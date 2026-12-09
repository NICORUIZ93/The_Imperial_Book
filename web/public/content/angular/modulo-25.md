# Módulo 25: Despliegue y CI/CD

**Objetivo:** construir la aplicación para producción y leer lo que dice `ng build`, poner límites de peso, usar entornos, publicarla en Nginx sin el 404 al recargar, automatizar pruebas y construcción con GitHub Actions y actualizar Angular con `ng update`.

**Fuente:** documentación oficial de Angular 22 (angular.dev). Probado el 8 de diciembre de 2026 con Angular 22.3: `ng build` en producción y development, una ruta perezosa, budgets, entornos con `ng serve` y `ng build`, Nginx 1.27 en Docker, el workflow ejecutado con `act` (en verde, sin `package-lock.json` y con una prueba fallida) y `ng update` de Angular 21.2 a 22.3. Se quitaron las líneas con la ruta del laboratorio; los segundos cambian en cada corrida.

En cada ejemplo está el código completo: escríbelo en tu aplicación (carpeta `src/app`, capítulo 0), guarda y corre el comando; debes ver lo mismo.

## Aprende construyendo

### Tema 1: ng build y la carpeta dist/<app>/browser · Básico · 15 min

#### Explicación

**Construir** (build) es convertir tu proyecto en archivos que cualquier servidor web puede entregar. `ng build` lo hace en modo **producción** (production): achica el código, quita lo que no se usa y le pone a cada archivo un **hash**, un código en el nombre que cambia cuando cambia el contenido. El resultado queda en `dist/<nombre-del-proyecto>/browser`, y esa carpeta es lo único que se sube al servidor.

#### Ejemplos

```animacion
a25-ng-build
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · Construir y mirar qué quedó**

La página más simple de la panadería, construida para producción.

`src/app/app.ts`

```ts
import { Component } from '@angular/core';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {}
```

`src/app/app.html`

```html
<h1>Panadería La Espiga</h1>
<p>Pan de bono, almojábana y mantecada.</p>
```

```salida
$ ng build
Initial chunk files | Names         |  Raw size | Estimated transfer size
main-MT3BJZOD.js    | main          | 192.30 kB |                52.34 kB
styles-5INURTSO.css | styles        |   0 bytes |                 0 bytes

                    | Initial total | 192.30 kB |                52.34 kB

Application bundle generation complete. [16.601 seconds]
```

```salida
$ ls dist/mi-primera-app/browser
favicon.ico
index.html
main-MT3BJZOD.js
styles-5INURTSO.css
```

Cuatro archivos: la página (`index.html`), el código (`main-…js`), los estilos y lo que había en `public/`. `MT3BJZOD` es el hash.

**Ejemplo 2 · Producción contra development**

El mismo código, construido sin achicar.

```salida
$ ng build --configuration development
Initial chunk files | Names         | Raw size
main.js             | main          |  1.36 MB | 
styles.css          | styles        | 95 bytes | 

                    | Initial total |  1.36 MB

Application bundle generation complete. [11.303 seconds]
```

```salida
$ ls dist/mi-primera-app/browser
favicon.ico
index.html
main.js
main.js.map
styles.css
styles.css.map
```

1,36 MB contra 192,30 kB, sin hash y con archivos `.map` para depurar. Al servidor siempre va lo de `ng build` sin opciones.

### Tema 2: Initial chunk files y Lazy chunk files · Básico · 15 min

#### Explicación

Un **chunk** es un trozo del JavaScript de tu aplicación. `ng build` los muestra en dos grupos: **Initial chunk files**, lo que el navegador descarga al abrir la página, y **Lazy chunk files**, lo que se descarga después, cuando hace falta (una ruta con `loadComponent` o un `@defer`). La columna **Estimated transfer size** es lo que viaja comprimido por la red.

#### Ejemplos

```animacion
a25-initial-lazy
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · Dos páginas, todo inicial**

La panadería con dos rutas, Inicio y Pedido, cargadas con `component`.

`src/app/inicio/inicio.ts`

```ts
import { Component } from '@angular/core';

@Component({
  selector: 'app-inicio',
  template: `<p>Pan de bono, almojábana y mantecada.</p>`,
})
export class Inicio {}
```

`src/app/pedido/pedido.ts`

```ts
import { Component } from '@angular/core';

@Component({
  selector: 'app-pedido',
  template: `<p>Tu pedido está vacío.</p>`,
})
export class Pedido {}
```

`src/app/app.routes.ts`

```ts
import { Routes } from '@angular/router';
import { Inicio } from './inicio/inicio';
import { Pedido } from './pedido/pedido';

export const routes: Routes = [
  { path: '', component: Inicio },
  { path: 'pedido', component: Pedido },
];
```

`src/app/app.ts`

```ts
import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterOutlet],
  templateUrl: './app.html',
})
export class App {}
```

`src/app/app.html`

```html
<h1>Panadería La Espiga</h1>
<nav>
  <a routerLink="/">Inicio</a> |
  <a routerLink="/pedido">Pedido</a>
</nav>
<router-outlet />
```

```salida
$ ng build
Initial chunk files | Names         |  Raw size | Estimated transfer size
main-2OYEJF5F.js    | main          | 206.26 kB |                56.33 kB
styles-5INURTSO.css | styles        |   0 bytes |                 0 bytes

                    | Initial total | 206.26 kB |                56.33 kB

Application bundle generation complete. [9.420 seconds]
```

`app.config.ts` queda como lo creó `ng new` (con `provideRouter(routes)`). Solo hay «Initial chunk files»: las dos páginas viajan juntas en `main`.

**Ejemplo 2 · Pedido, perezosa**

Solo cambia `app.routes.ts`; los demás archivos quedan igual que en el ejemplo 1.

`src/app/app.routes.ts`

```ts
import { Routes } from '@angular/router';
import { Inicio } from './inicio/inicio';

export const routes: Routes = [
  { path: '', component: Inicio },
  { path: 'pedido', loadComponent: () => import('./pedido/pedido').then(m => m.Pedido) },
];
```

```salida
$ ng build
Initial chunk files | Names         |  Raw size | Estimated transfer size
chunk-XOGDBNMN.js   | -             | 111.88 kB |                33.84 kB
main-J5AYSNE7.js    | main          |  95.50 kB |                24.19 kB
styles-5INURTSO.css | styles        |   0 bytes |                 0 bytes

                    | Initial total | 207.38 kB |                58.03 kB

Lazy chunk files    | Names         |  Raw size | Estimated transfer size
chunk-UPAFTBE2.js   | pedido        | 314 bytes |               314 bytes

Application bundle generation complete. [4.269 seconds]
```

Así se ve la página después de tocar «Pedido»:

```resultado
<h1>Panadería La Espiga</h1>
<nav><a href="/">Inicio</a> | <a href="/pedido">Pedido</a></nav>
<p>Tu pedido está vacío.</p>
```

En la pestaña «Red» (F12), al abrir la página se piden `chunk-XOGDBNMN.js` y `main-J5AYSNE7.js`; `chunk-UPAFTBE2.js` llega solo al tocar «Pedido». Pedido es tan pequeña (314 bytes) que el inicial no bajó: separar vale la pena con páginas grandes.

### Tema 3: Budgets · Básico · 15 min

#### Explicación

Un **budget** (presupuesto) es un límite de peso que tú pones en `angular.json`. Tiene dos niveles: `maximumWarning`, que solo avisa, y `maximumError`, que hace fallar la construcción. El proyecto nuevo trae dos: el código inicial (avisa en 500 kB, falla en 1 MB) y los estilos de cada componente (avisa en 4 kB, falla en 8 kB). Solo se revisan con `ng build`, no con `ng serve`.

#### Ejemplos

```animacion
a25-budgets
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · Un aviso a la medida de la tienda**

La tienda del tema 2 (ejemplo 2) pesa 207,38 kB. Bajamos el aviso a 200 kB para ver qué pasa al pasarse. Este es el `angular.json` completo; solo cambió `"maximumWarning": "200kB"`.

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
    "mi-primera-app": {
      "projectType": "application",
      "schematics": {},
      "root": "",
      "sourceRoot": "src",
      "prefix": "app",
      "architect": {
        "build": {
          "builder": "@angular/build:application",
          "options": {
            "browser": "src/main.ts",
            "tsConfig": "tsconfig.app.json",
            "assets": [
              {
                "glob": "**/*",
                "input": "public"
              }
            ],
            "styles": [
              "src/styles.css"
            ]
          },
          "configurations": {
            "production": {
              "budgets": [
                {
                  "type": "initial",
                  "maximumWarning": "200kB",
                  "maximumError": "1MB"
                },
                {
                  "type": "anyComponentStyle",
                  "maximumWarning": "4kB",
                  "maximumError": "8kB"
                }
              ],
              "outputHashing": "all"
            },
            "development": {
              "optimization": false,
              "extractLicenses": false,
              "sourceMap": true
            }
          },
          "defaultConfiguration": "production"
        },
        "serve": {
          "builder": "@angular/build:dev-server",
          "configurations": {
            "production": {
              "buildTarget": "mi-primera-app:build:production"
            },
            "development": {
              "buildTarget": "mi-primera-app:build:development"
            }
          },
          "defaultConfiguration": "development"
        },
        "test": {
          "builder": "@angular/build:unit-test"
        }
      }
    }
  }
}
```

```salida
$ ng build
                    | Initial total | 207.38 kB |                58.03 kB

Lazy chunk files    | Names         |  Raw size | Estimated transfer size
chunk-UPAFTBE2.js   | pedido        | 314 bytes |               314 bytes

Application bundle generation complete. [20.883 seconds]

▲ [WARNING] bundle initial exceeded maximum budget. Budget 200.00 kB was not met by 7.38 kB with a total of 207.38 kB.
```

Dice: el límite era 200 kB, la tienda pesa 207,38 kB y se pasó por 7,38 kB. Es solo un aviso: la construcción terminó (`complete`) y la carpeta `browser` quedó llena.

### Tema 4: Entornos: ng g environments y fileReplacements · Básico · 20 min

#### Explicación

Un **entorno** (environment) es un archivo con valores que cambian entre tu computador y producción, como la dirección del servidor de datos. `ng g environments` crea `environment.ts` (producción) y `environment.development.ts`, y agrega en `angular.json` un **fileReplacements**: una orden para que, en la configuración `development`, Angular use el segundo archivo en lugar del primero. Tu código siempre importa `environment.ts`.

#### Ejemplos

```animacion
a25-environments
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · La dirección del servidor con ng serve**

Crear los entornos, llenarlos y mostrar la dirección en Inicio.

```salida
$ ng g environments
CREATE src/environments/environment.ts (31 bytes)
CREATE src/environments/environment.development.ts (31 bytes)
UPDATE angular.json (2152 bytes)
```

`src/environments/environment.ts`

```ts
export const environment = {
  apiUrl: 'https://api.laespiga.co',
};
```

`src/environments/environment.development.ts`

```ts
export const environment = {
  apiUrl: 'http://localhost:3000',
};
```

`src/app/inicio/inicio.ts`

```ts
import { Component } from '@angular/core';
import { environment } from '../../environments/environment';

@Component({
  selector: 'app-inicio',
  template: `
    <p>Pan de bono, almojábana y mantecada.</p>
    <p>Servidor: {{ api }}</p>
  `,
})
export class Inicio {
  api = environment.apiUrl;
}
```

Con `ng serve` (usa `development`), en `http://localhost:4200/`:

```resultado
<h1>Panadería La Espiga</h1>
<nav><a href="/">Inicio</a> | <a href="/pedido">Pedido</a></nav>
<p>Pan de bono, almojábana y mantecada.</p>
<p>Servidor: http://localhost:3000</p>
```

El código importa `environment.ts`, pero `ng serve` lo cambió por `environment.development.ts` gracias al `fileReplacements`.

**Ejemplo 2 · Lo mismo construido para producción**

Ningún archivo cambia: solo el comando. Se corre `ng build` y se sirve la carpeta `browser`.

```resultado
<h1>Panadería La Espiga</h1>
<nav><a href="/">Inicio</a> | <a href="/pedido">Pedido</a></nav>
<p>Pan de bono, almojábana y mantecada.</p>
<p>Servidor: https://api.laespiga.co</p>
```

Producción no tiene `fileReplacements`, así que usa `environment.ts` tal cual. Como este archivo termina dentro del JavaScript que descarga cualquiera, ahí van direcciones, nunca contraseñas ni claves secretas.

### Tema 5: Servir con Nginx: try_files y el respaldo a index.html · Básico · 15 min

#### Explicación

**Nginx** es un programa servidor web muy usado para entregar archivos. Tu aplicación tiene un solo `index.html`; `/pedido` no es un archivo, es una ruta que arma Angular. Si alguien recarga en `/pedido`, Nginx busca ese archivo, no lo encuentra y responde **404**. La regla `try_files $uri $uri/ /index.html;` le dice: si no existe el archivo, entrega `index.html`, y Angular muestra la ruta correcta.

#### Ejemplos

```animacion
a25-nginx
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · Nginx sin respaldo: el 404**

La tienda del tema 2 (ejemplo 2), construida con `ng build`, servida por Nginx en Docker. En la configuración, `=404` significa «si no existe, responde 404».

`nginx.conf`

```nginx
server {
    listen 80;
    root /usr/share/nginx/html;
    index index.html;

    location / {
        try_files $uri $uri/ =404;
    }
}
```

```salida
$ docker run -d --name espiga -p 8080:80 -v "$PWD/dist/mi-primera-app/browser:/usr/share/nginx/html:ro" -v "$PWD/nginx.conf:/etc/nginx/conf.d/default.conf:ro" nginx:1.27-alpine
7a4a81afda1471ade485324b21bfe83d0f44e6bb15226c6dfbbbd84d5092a181
```

```salida
$ curl -i http://localhost:8080/pedido
HTTP/1.1 404 Not Found
Server: nginx/1.27.5
Content-Type: text/html
Content-Length: 153

<html>
<head><title>404 Not Found</title></head>
<body>
<center><h1>404 Not Found</h1></center>
<hr><center>nginx/1.27.5</center>
</body>
</html>
```

En el navegador pasa lo mismo: abrir `http://localhost:8080/` y tocar «Pedido» funciona (Angular cambia la página sin pedir nada), pero al recargar con F5 en `/pedido` se ve:

```resultado
<h1>404 Not Found</h1>
<p>nginx/1.27.5</p>
```

**Ejemplo 2 · El respaldo a index.html**

Solo cambia la línea de `try_files`. Después: `docker restart espiga`.

`nginx.conf`

```nginx
server {
    listen 80;
    root /usr/share/nginx/html;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

```salida
$ curl -i http://localhost:8080/pedido
HTTP/1.1 200 OK
Server: nginx/1.27.5
Content-Type: text/html
Content-Length: 477

<!doctype html>
<html lang="en" data-beasties-container>
```

Al recargar en `/pedido`:

```resultado
<h1>Panadería La Espiga</h1>
<nav><a href="/">Inicio</a> | <a href="/pedido">Pedido</a></nav>
<p>Tu pedido está vacío.</p>
```

Nginx entregó `index.html` (200); Angular leyó la dirección `/pedido` y mostró la página. Los archivos que sí existen, como `main-J5AYSNE7.js`, se siguen entregando tal cual.

### Tema 6: GitHub Actions: un pipeline de CI · Básico · 20 min

#### Explicación

**CI** (integración continua) es que una máquina pruebe y construya tu proyecto cada vez que subes cambios. **GitHub Actions** lo hace con un **workflow**: un archivo YAML en `.github/workflows/` con **jobs** (trabajos) y **steps** (pasos). Si una prueba falla, el cambio sale en rojo y te enteras antes de publicar. **CD** (despliegue continuo) es el paso siguiente: publicar solo lo que salió en verde.

Para probarlo sin subir nada usamos **act**, un programa que lee tu workflow y lo corre en tu computador dentro de Docker, como lo haría GitHub. `-P ubuntu-latest=…` le dice qué imagen usar en lugar de la máquina Ubuntu de GitHub.

#### Ejemplos

```animacion
a25-github-actions
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · Instalar, probar y construir**

El workflow completo y la prueba que corre. La tienda es la del tema 4.

`.github/workflows/ci.yml`

```yaml
name: CI

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  construir:
    runs-on: ubuntu-latest
    steps:
      - name: Descargar el código
        uses: actions/checkout@v4

      - name: Instalar Node.js 22
        uses: actions/setup-node@v4
        with:
          node-version: 22

      - name: Instalar dependencias
        run: npm ci

      - name: Probar
        run: npm test -- --watch=false

      - name: Construir
        run: npm run build
```

`src/app/app.spec.ts`

```ts
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';
import { routes } from './app.routes';

describe('App', () => {
  it('muestra el nombre de la panadería', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const titulo = fixture.nativeElement.querySelector('h1');
    expect(titulo.textContent).toContain('Panadería La Espiga');
  });
});
```

```salida
$ act push -P ubuntu-latest=mirror.gcr.io/library/node:22-bookworm-slim
[CI/construir] ⭐ Run Main Descargar el código
[CI/construir]   ✅  Success - Main Descargar el código [190.202892ms]
[CI/construir] ⭐ Run Main Instalar Node.js 22
[CI/construir]   | node: v22.23.5
[CI/construir]   ✅  Success - Main Instalar Node.js 22 [51.593549574s]
[CI/construir] ⭐ Run Main Instalar dependencias
[CI/construir]   | added 312 packages, and audited 313 packages in 1m
[CI/construir]   ✅  Success - Main Instalar dependencias [1m16.631399415s]
[CI/construir] ⭐ Run Main Probar
[CI/construir]   |  Test Files  1 passed (1)
[CI/construir]   |       Tests  1 passed (1)
[CI/construir]   ✅  Success - Main Probar [42.728612474s]
[CI/construir] ⭐ Run Main Construir
[CI/construir]   |                     | Initial total | 207.81 kB |                58.12 kB
[CI/construir]   | Application bundle generation complete. [29.629 seconds]
[CI/construir]   ✅  Success - Main Construir [47.963232856s]
[CI/construir] 🏁  Job succeeded
```

Cada paso corre solo si el anterior salió bien. Se copiaron las líneas principales; act muestra además todo lo que imprime cada comando.

**Ejemplo 2 · Sin package-lock.json**

El mismo workflow, en un proyecto donde no se subió `package-lock.json` a git.

```salida
$ act push -P ubuntu-latest=mirror.gcr.io/library/node:22-bookworm-slim
[CI/construir] ⭐ Run Main Instalar dependencias
[CI/construir]   | npm error code EUSAGE
[CI/construir]   | npm error
[CI/construir]   | npm error The `npm ci` command can only install with an existing package-lock.json or
[CI/construir]   | npm error npm-shrinkwrap.json with lockfileVersion >= 1. Run an install with npm@5 or
[CI/construir]   | npm error later to generate a package-lock.json file, then try again.
[CI/construir]   ❌  Failure - Main Instalar dependencias [3.697943403s]
[CI/construir] 🏁  Job failed
```

`npm ci` instala exactamente las versiones anotadas en `package-lock.json`; sin ese archivo se niega. Súbelo siempre a git junto con `package.json`.

**Ejemplo 3 · Una prueba que falla**

Alguien cambió el título y subió el cambio. Solo cambió `app.html`.

`src/app/app.html`

```html
<h1>Panadería</h1>
<nav>
  <a routerLink="/">Inicio</a> |
  <a routerLink="/pedido">Pedido</a>
</nav>
<router-outlet />
```

```salida
$ act push -P ubuntu-latest=mirror.gcr.io/library/node:22-bookworm-slim
[CI/construir] ⭐ Run Main Probar
[CI/construir]   |      × muestra el nombre de la panadería 198ms
[CI/construir]   |  Test Files  1 failed (1)
[CI/construir]   |       Tests  1 failed (1)
[CI/construir]   | AssertionError: expected 'Panadería' to contain 'Panadería La Espiga'
[CI/construir]   | 
[CI/construir]   | Expected: "Panadería La Espiga"
[CI/construir]   | Received: "Panadería"
[CI/construir]   ❌  Failure - Main Probar [21.082936538s]
[CI/construir] 🏁  Job failed
```

«Construir» ni siquiera corrió. En GitHub, ese cambio aparecería con una ✗ roja antes de llegar a los clientes.

### Tema 7: Actualizar con ng update · Básico · 15 min

#### Explicación

Angular saca una versión mayor cada seis meses. `ng update` cambia las versiones en `package.json`, instala y corre **migraciones**: cambios automáticos a tu código para que siga funcionando igual. Antes de empezar exige que todo esté guardado en git, para que puedas ver qué cambió y volver atrás si algo sale mal.

#### Ejemplos

```animacion
a25-ng-update
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · Preguntar qué hay nuevo**

Una tienda creada con Angular 21. Así está su componente:

`src/app/app.ts`

```ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  cantidad = signal(0);
}
```

`src/app/app.html`

```html
<h1>Panadería La Espiga</h1>
<p>Panes en el carrito: {{ cantidad() }}</p>
```

```salida
$ ng update
Using package manager: npm
Collecting installed dependencies...
Found 15 dependencies.
    We analyzed your package.json, there are some packages to update:
    
      Name                       Version                  Command to update
     ------------------------------------------------------------------------
      @angular/cli               21.2.32 -> 22.3.0        ng update @angular/cli
      @angular/core              21.2.27 -> 22.3.2        ng update @angular/core
```

Sin nombres de paquetes, `ng update` no cambia nada: solo dice qué hay y con qué comando. En un proyecto al día responde `everything seems to be in order. Good work!`.

**Ejemplo 2 · El error de los cambios sin guardar**

Con un archivo modificado y sin `git commit`:

```salida
$ ng update @angular/core @angular/cli
Error: Repository is not clean. Please commit or stash any changes before updating.
```

Se arregla con `git add -A` y `git commit -m "Antes de actualizar"`.

**Ejemplo 3 · La actualización con su migración**

Con todo guardado:

```salida
$ ng update @angular/core @angular/cli
Updating package.json with dependency @angular/core to version 22.3.2...
Updating package.json with dependency @angular/cli to version 22.3.0...
Updating package.json with dependency typescript to version 6.0.3...
✔ Installing packages
** Executing migrations of package '@angular/core' **

❯ Adds `ChangeDetectionStrategy.Eager` to all components.
UPDATE src/app/app.ts (241 bytes)
  Migration completed (1 file modified).
```

Así quedó `app.ts`, sin que nadie lo escribiera:

`src/app/app.ts`

```ts
import { Component, signal, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './app.html',
})
export class App {
  cantidad = signal(0);
}
```

```resultado
<h1>Panadería La Espiga</h1>
<p>Panes en el carrito: 0</p>
```

En Angular 22 los componentes ya no se revisan en cada ciclo por defecto; `Eager` conserva la forma de Angular 21. Después, `ng build` terminó sin errores: guarda otra vez en git y deja que el workflow del tema 6 lo pruebe.

### Tema 8: El error más común: bundle initial exceeded maximum budget · Básico · 10 min

#### Explicación

El error aparece cuando el código inicial supera el `maximumError` del budget. La construcción falla, la carpeta `browser` queda vacía y, en GitHub Actions, el paso «Construir» sale en rojo. No es un fallo de Angular: es tu propio límite avisándote que la aplicación creció demasiado.

#### Ejemplos

```animacion
a25-budget-error
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · Provocar el error**

La tienda del tema 2 (ejemplo 2), con un límite de error de 205 kB. Este es el `angular.json` completo; cambiaron `"maximumWarning": "200kB"` y `"maximumError": "205kB"`.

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
    "mi-primera-app": {
      "projectType": "application",
      "schematics": {},
      "root": "",
      "sourceRoot": "src",
      "prefix": "app",
      "architect": {
        "build": {
          "builder": "@angular/build:application",
          "options": {
            "browser": "src/main.ts",
            "tsConfig": "tsconfig.app.json",
            "assets": [
              {
                "glob": "**/*",
                "input": "public"
              }
            ],
            "styles": [
              "src/styles.css"
            ]
          },
          "configurations": {
            "production": {
              "budgets": [
                {
                  "type": "initial",
                  "maximumWarning": "200kB",
                  "maximumError": "205kB"
                },
                {
                  "type": "anyComponentStyle",
                  "maximumWarning": "4kB",
                  "maximumError": "8kB"
                }
              ],
              "outputHashing": "all"
            },
            "development": {
              "optimization": false,
              "extractLicenses": false,
              "sourceMap": true
            }
          },
          "defaultConfiguration": "production"
        },
        "serve": {
          "builder": "@angular/build:dev-server",
          "configurations": {
            "production": {
              "buildTarget": "mi-primera-app:build:production"
            },
            "development": {
              "buildTarget": "mi-primera-app:build:development"
            }
          },
          "defaultConfiguration": "development"
        },
        "test": {
          "builder": "@angular/build:unit-test"
        }
      }
    }
  }
}
```

```salida
$ ng build
Application bundle generation failed. [20.374 seconds]

▲ [WARNING] bundle initial exceeded maximum budget. Budget 200.00 kB was not met by 7.38 kB with a total of 207.38 kB.


✘ [ERROR] bundle initial exceeded maximum budget. Budget 205.00 kB was not met by 2.38 kB with a total of 207.38 kB.
```

```salida
$ ls dist/mi-primera-app/browser
```

`failed` y una carpeta vacía: no hay nada que subir. El mensaje dice que el límite era 205 kB y la tienda se pasó por 2,38 kB.

**Ejemplo 2 · El arreglo**

Hay dos salidas: quitar peso (otra ruta con `loadComponent`, un `@defer`) o, si el crecimiento es justo, subir el límite a propósito. Aquí se vuelve a los valores que trae el proyecto: en `angular.json`, `"maximumWarning": "500kB"` y `"maximumError": "1MB"`.

```salida
$ ng build
Initial chunk files | Names         |  Raw size | Estimated transfer size
chunk-XOGDBNMN.js   | -             | 111.88 kB |                33.84 kB
main-J5AYSNE7.js    | main          |  95.50 kB |                24.19 kB
styles-5INURTSO.css | styles        |   0 bytes |                 0 bytes

                    | Initial total | 207.38 kB |                58.03 kB

Lazy chunk files    | Names         |  Raw size | Estimated transfer size
chunk-UPAFTBE2.js   | pedido        | 314 bytes |               314 bytes

Application bundle generation complete. [4.269 seconds]
```

Sin aviso ni error, y la carpeta `browser` vuelve a tener los archivos.
