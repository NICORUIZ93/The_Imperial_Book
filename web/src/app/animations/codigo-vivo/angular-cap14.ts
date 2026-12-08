import { LiveCodeConfig, LiveFile, TERMINAL } from './codigo-vivo-model';

// Capítulo 14 de Angular: actualizar a una versión nueva. Probado el 8 dic 2026 con un
// proyecto creado con Angular CLI 21.2 y actualizado con ng update a Angular 22.3.2
// (CLI 22.3.0). La salida de los comandos y el cambio en app.ts son los reales; se
// recortaron líneas que no cambian nada («Migration completed (No changes made)»).

const f = (name: string, ...lines: string[]): LiveFile => ({ name, code: lines.join('\n') });
// La página de bienvenida que trae ng new, con el título de app.ts.
const BIENVENIDA = '<div class="cv-h1">Hello, tienda</div><p>Congratulations! Your app is running. 🎉</p>';

const APP_21 = f('app.ts',
  "import { Component, signal } from '@angular/core';",
  "import { RouterOutlet } from '@angular/router';",
  '',
  '@Component({',
  "  selector: 'app-root',",
  '  imports: [RouterOutlet],',
  "  templateUrl: './app.html',",
  "  styleUrl: './app.css'",
  '})',
  'export class App {',
  "  protected readonly title = signal('tienda');",
  '}',
);

const APP_22 = f('app.ts',
  "import { Component, signal, ChangeDetectionStrategy } from '@angular/core';",
  "import { RouterOutlet } from '@angular/router';",
  '',
  '@Component({',
  "  selector: 'app-root',",
  '  imports: [RouterOutlet],',
  "  templateUrl: './app.html',",
  '  changeDetection: ChangeDetectionStrategy.Eager,',
  "  styleUrl: './app.css',",
  '})',
  'export class App {',
  "  protected readonly title = signal('tienda');",
  '}',
);

export const NG_VERSION: LiveCodeConfig = {
  title: 'Qué versión de Angular tienes',
  steps: [
    {
      caption: 'ng version, dentro de la carpeta del proyecto, dice qué versión usa. Este proyecto se creó con Angular 21.',
      files: [f(TERMINAL,
        '$ ng version',
        'Angular CLI       : 21.2.32',
        'Angular           : 21.2.27',
        'Node.js           : 22.23.5',
        'Package Manager   : npm 10.9.9',
      )],
      active: TERMINAL,
      highlight: [1, 2],
    },
    {
      caption: 'El primer número es la versión mayor (21). Angular saca una mayor cada seis meses; las otras dos traen arreglos.',
      files: [f(TERMINAL,
        '$ ng version',
        'Angular CLI       : 21.2.32',
        'Angular           : 21.2.27',
      )],
      active: TERMINAL,
      highlight: [2],
    },
    {
      caption: 'ng update, sin nada más, revisa y dice qué se puede actualizar y con qué comando. No cambia nada todavía.',
      files: [f(TERMINAL,
        '$ ng update',
        'We analyzed your package.json, there are some packages to update:',
        '',
        '  Name               Version                  Command to update',
        '  ----------------------------------------------------------------',
        '  @angular/cli       21.2.32 -> 22.3.0        ng update @angular/cli',
        '  @angular/core      21.2.27 -> 22.3.2        ng update @angular/core',
      )],
      active: TERMINAL,
      highlight: [5, 6],
    },
  ],
};

export const NG_UPDATE: LiveCodeConfig = {
  title: 'ng update: actualizar y dejar que Angular arregle tu código',
  steps: [
    {
      caption: 'Primero se guarda todo en git. ng update cambia muchos archivos; así puedes ver qué cambió y volver atrás.',
      files: [f(TERMINAL, '$ git add -A', '$ git commit -m "Antes de actualizar a Angular 22"')],
      active: TERMINAL,
    },
    {
      caption: 'Se actualizan juntos el núcleo y la CLI. Primero cambia las versiones en package.json e instala.',
      files: [f(TERMINAL,
        '$ ng update @angular/core @angular/cli',
        'Updating package.json with dependency @angular/core to version 22.3.2...',
        'Updating package.json with dependency @angular/cli to version 22.3.0...',
        'Updating package.json with dependency typescript to version 6.0.3...',
        '✔ Installing packages',
      )],
      active: TERMINAL,
      highlight: [0],
    },
    {
      caption: 'Después corre las migraciones: cambios automáticos a tu código para que siga funcionando igual en la versión nueva.',
      files: [f(TERMINAL,
        "** Executing migrations of package '@angular/core' **",
        '❯ Adds `ChangeDetectionStrategy.Eager` to all components.',
        'UPDATE src/app/app.ts',
        '  Migration completed (1 file modified).',
      )],
      active: TERMINAL,
      highlight: [1, 2],
    },
    {
      caption: 'Así estaba app.ts antes de actualizar.',
      files: [APP_21],
      active: 'app.ts',
      preview: BIENVENIDA,
    },
    {
      caption: 'Así quedó: la migración agregó una línea para que el componente se actualice como en Angular 21. Tú no escribiste nada.',
      files: [APP_22],
      active: 'app.ts',
      highlight: [0, 7],
      preview: BIENVENIDA,
    },
    {
      caption: 'Al final, la prueba: ng version dice 22 y ng build termina sin errores. Ahí se guarda otra vez en git.',
      files: [f(TERMINAL,
        '$ ng version',
        'Angular CLI       : 22.3.0',
        'Angular           : 22.3.2',
        '$ ng build',
        'Application bundle generation complete.',
      )],
      active: TERMINAL,
      highlight: [1, 2, 4],
    },
  ],
};

export const NG_UPDATE_SUCIO: LiveCodeConfig = {
  title: 'El error de actualizar con cambios sin guardar',
  steps: [
    {
      caption: 'Tenías un cambio sin guardar en git (en main.ts) y corriste ng update.',
      files: [f(TERMINAL,
        '$ ng update @angular/core @angular/cli',
        'Error: Repository is not clean. Please commit or stash any changes before updating.',
      )],
      active: TERMINAL,
      highlight: [1],
    },
    {
      caption: 'Dice: «el repositorio no está limpio; guarda (commit) o aparta (stash) tus cambios antes de actualizar». No cambió nada.',
      files: [f(TERMINAL, 'Error: Repository is not clean. Please commit or stash any changes before updating.')],
      active: TERMINAL,
      highlight: [0],
    },
    {
      caption: 'Se arregla guardando primero. Después ng update sí corre.',
      files: [f(TERMINAL,
        '$ git add -A',
        '$ git commit -m "Antes de actualizar"',
        '$ ng update @angular/core @angular/cli',
        'Updating package.json with dependency @angular/core to version 22.3.2...',
      )],
      active: TERMINAL,
      highlight: [0, 1],
    },
  ],
};
