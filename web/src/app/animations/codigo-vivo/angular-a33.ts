import { LiveCodeConfig, LiveFile, TERMINAL } from './codigo-vivo-model';

// Capítulo 33 de Angular (opcional): Angular Native. El código de src/app/app.ts, app.test.ts y
// package.json está copiado de la plantilla @ng-native/template 0.33.0 (descargada de npm el
// 8 dic 2026 solo para leerla) y las reglas, de su AGENTS.md y su README. NO se probó en un
// teléfono ni en un simulador, ni se instalaron sus dependencias (Expo 58, React Native 0.88):
// lo que se ve a la derecha es el resultado que describe la documentación del proyecto.

const f = (name: string, ...lines: string[]): LiveFile => ({ name, code: lines.join('\n') });

const PLANTILLA = (titulo: string, boton: string) => f('src/app/app.ts',
  "import { Component, signal } from '@angular/core';",
  "import { Pressable, SafeAreaProvider, SafeAreaView, Text, View } from '@ng-native/components';",
  '',
  '@Component({',
  '  imports: [Pressable, SafeAreaProvider, SafeAreaView, Text, View],',
  "  selector: 'app-root',",
  '  template: `',
  '    <safe-area-provider>',
  '      <safe-area-view class="screen">',
  '        <view class="body">',
  `          <text class="title">${titulo}</text>`,
  '          <pressable accessibilityRole="button" class="button" (press)="count.set(count() + 1)">',
  `            <text class="label">${boton}</text>`,
  '          </pressable>',
  '        </view>',
  '      </safe-area-view>',
  '    </safe-area-provider>',
  '  `,',
  '})',
  'export class App {',
  '  protected readonly count = signal(0);',
  '}',
);
const TELEFONO = (titulo: string, boton: string) =>
  `<p><i>Resultado esperado en el teléfono (según la documentación)</i></p><h1>${titulo}</h1><p><span class="cv-btn-falso">${boton}</span></p>`;

// Tema 1: qué es Angular Native.
export const A33_QUE_ES: LiveCodeConfig = {
  title: 'Angular Native: el mismo Angular, vistas del teléfono',
  steps: [
    {
      caption: 'En el navegador, Angular dibuja HTML: un <button> con (click).',
      files: [f('web: app.html', '<h1>Panadería La Espiga</h1>', '<button (click)="count.set(count() + 1)">Pedidos: {{ count() }}</button>')],
      active: 'web: app.html',
      preview: '<h1>Panadería La Espiga</h1><span class="cv-btn-falso">Pedidos: 0</span>',
    },
    {
      caption: 'En Angular Native no hay HTML: <pressable> y <text> se vuelven piezas nativas de iOS o Android. El componente y el signal son los mismos.',
      files: [f('web: app.html', '<h1>Panadería La Espiga</h1>', '<button (click)="count.set(count() + 1)">Pedidos: {{ count() }}</button>'), f('nativo: template', '<text class="title">Panadería La Espiga</text>', '<pressable accessibilityRole="button" (press)="count.set(count() + 1)">', '  <text>Pedidos: {{ count() }}</text>', '</pressable>')],
      active: 'nativo: template',
      preview: TELEFONO('Panadería La Espiga', 'Pedidos: 0'),
    },
    {
      caption: 'Es un proyecto en alfa (versión 0.33.0), de la comunidad, no del equipo de Angular. Su forma de uso puede cambiar entre versiones 0.x.',
      files: [f('package.json', '"dependencies": {', '  "@ng-native/components": "0.33.0",', '  "@angular/core": "^22.0.0",', '  "expo": "~58.1.0",', '  "react-native": "0.88.1"', '}')],
      active: 'package.json',
      highlight: [1, 2],
    },
  ],
};

// Tema 2: crear el proyecto con la plantilla.
export const A33_CREAR: LiveCodeConfig = {
  title: 'Crear la aplicación con @ng-native/template',
  steps: [
    {
      caption: 'Expo es la herramienta que crea, arranca y empaqueta la aplicación del teléfono. Se le pasa la plantilla de Angular Native.',
      files: [f(TERMINAL, '$ npx create-expo-app@latest mi-app --template @ng-native/template', '$ cd mi-app', '$ npm start')],
      active: TERMINAL,
      highlight: [0],
    },
    {
      caption: 'npm start levanta Metro (el servidor de desarrollo) y muestra un código QR. Se escanea con la aplicación Expo Go.',
      files: [f(TERMINAL, '$ npx create-expo-app@latest mi-app --template @ng-native/template', '$ cd mi-app', '$ npm start'), f('package.json', '"scripts": {', '  "start": "expo start",', '  "android": "expo start --android",', '  "ios": "expo start --ios",', '  "test": "vitest run --project node"', '}')],
      active: 'package.json',
      highlight: [1],
    },
    {
      caption: 'Lo que la documentación dice que verás en el teléfono: un título y un botón azul que cuenta toques. No se probó en un teléfono al escribir este capítulo.',
      files: [PLANTILLA('Angular, natively', 'Tapped {{ count() }} times')],
      active: 'src/app/app.ts',
      preview: TELEFONO('Angular, natively', 'Tapped 0 times'),
    },
  ],
};

// Tema 3: componentes nativos.
export const A33_COMPONENTES: LiveCodeConfig = {
  title: 'Componentes nativos: view, text y pressable',
  steps: [
    {
      caption: 'Cada etiqueta nativa es un componente que se importa de @ng-native/components, como cualquier componente de Angular.',
      files: [PLANTILLA('Angular, natively', 'Tapped {{ count() }} times')],
      active: 'src/app/app.ts',
      highlight: [1, 4],
    },
    {
      caption: '<view> es una caja (como un div), <text> muestra texto y <pressable> es algo que se puede tocar.',
      files: [PLANTILLA('Angular, natively', 'Tapped {{ count() }} times')],
      active: 'src/app/app.ts',
      highlight: [9, 10, 11, 12, 13],
    },
    {
      caption: 'Tu turno: cambiamos los textos a la panadería y tocamos el botón (resultado esperado según la documentación).',
      files: [PLANTILLA('Panadería La Espiga', 'Pedidos: {{ count() }}')],
      active: 'src/app/app.ts',
      highlight: [10, 12],
      preview: '<p><i>Resultado esperado en el teléfono (según la documentación)</i></p><h1>Panadería La Espiga</h1><p><span class="cv-btn-falso">Pedidos: %n%</span></p>%controles%',
      controls: [{ kind: 'boton', text: 'Tocar el botón', op: 'sumar' }],
    },
  ],
};

// Tema 4: eventos nativos.
const NOMBRE = f('src/app/app.ts',
  "import { Component, signal } from '@angular/core';",
  "import { Text, TextInput, View } from '@ng-native/components';",
  '',
  '@Component({',
  '  imports: [Text, TextInput, View],',
  "  selector: 'app-root',",
  '  template: `',
  '    <view>',
  '      <text-input [(value)]="nombre" />',
  '      <text>Hola, {{ nombre() }}</text>',
  '    </view>',
  '  `,',
  '})',
  'export class App {',
  "  nombre = signal('');",
  '}',
);

export const A33_EVENTOS: LiveCodeConfig = {
  title: 'Eventos nativos: (press) y el campo de texto',
  steps: [
    {
      caption: 'En el teléfono no hay clic sino toque: (press) en un <pressable> reemplaza a (click).',
      files: [PLANTILLA('Angular, natively', 'Tapped {{ count() }} times')],
      active: 'src/app/app.ts',
      highlight: [11],
    },
    {
      caption: '<text-input> es el campo de texto. [(value)] lo une a un signal en las dos direcciones, como model() en el capítulo 8.',
      files: [NOMBRE],
      active: 'src/app/app.ts',
      highlight: [8, 14],
    },
    {
      caption: 'Tu turno: escribe un nombre (resultado esperado según la documentación). También existe (changeText) para recibir cada cambio.',
      files: [NOMBRE],
      active: 'src/app/app.ts',
      preview: '<p><i>Resultado esperado en el teléfono (según la documentación)</i></p>%controles%<p>Hola, %valor%</p>',
      controls: [{ kind: 'campo', label: 'Tu nombre', placeholder: 'Tu nombre' }],
    },
  ],
};

// Tema 5: estilos.
const ESTILOS = (oscuro: boolean) => f('styles', 'styles: `', '  .body { flex: 1; justify-content: center; gap: 12px; padding: 24px; }', '  .button { align-items: center; padding: 14px; border-radius: 10px; background-color: #3b6ef5; }', '  .label { color: #ffffff; font-size: 16px; font-weight: 600; }', ...(oscuro ? ['  @media (prefers-color-scheme: dark) {', '    .screen { background-color: #101014; }', '  }'] : []), '`,');

export const A33_ESTILOS: LiveCodeConfig = {
  title: 'Estilos: CSS que se convierte en estilos nativos',
  steps: [
    {
      caption: 'styles es CSS de verdad, compilado al construir. Todo es flex en columna por defecto, como en React Native.',
      files: [ESTILOS(false)],
      active: 'styles',
      highlight: [1],
    },
    {
      caption: 'El botón azul con esquinas redondas y su texto blanco salen de estas dos reglas.',
      files: [ESTILOS(false)],
      active: 'styles',
      highlight: [2, 3],
      preview: TELEFONO('Angular, natively', 'Tapped 0 times'),
    },
    {
      caption: '@media (prefers-color-scheme: dark) cambia los colores cuando el teléfono está en modo oscuro.',
      files: [ESTILOS(true)],
      active: 'styles',
      highlight: [4, 5, 6],
    },
  ],
};

// Tema 6: accesibilidad.
export const A33_ACCESIBILIDAD: LiveCodeConfig = {
  title: 'Accesibilidad en el teléfono: accessibilityRole y accessibilityLabel',
  steps: [
    {
      caption: 'Un <pressable> no es un botón para el lector de pantalla del teléfono hasta que se lo dices: accessibilityRole="button".',
      files: [PLANTILLA('Angular, natively', 'Tapped {{ count() }} times')],
      active: 'src/app/app.ts',
      highlight: [11],
    },
    {
      caption: 'accessibilityLabel le da nombre a un botón sin texto, como aria-label en el capítulo 30. Según la documentación, aria-label también funciona como alias.',
      files: [f('template', '<pressable accessibilityRole="button" accessibilityLabel="Agregar pan de bono" (press)="agregar()">', '  <text>+</text>', '</pressable>')],
      active: 'template',
      highlight: [0],
      preview: '<p><i>Lo que dice el lector del teléfono (según la documentación)</i></p><p>«Agregar pan de bono, botón».</p>',
    },
  ],
};

// Tema 7: pruebas.
const PRUEBA = f('src/app/app.test.ts',
  "import { render, screen, userEvent } from '@ng-native/testing';",
  "import { expect, test } from 'vitest';",
  "import { App } from './app.ts';",
  '',
  "test('counts taps', async () => {",
  '  await render(App);',
  '',
  "  await userEvent.setup().press(screen.getByRole('button', { name: 'Tapped 0 times' }));",
  '',
  "  expect(screen.getByText('Tapped 1 times')).toBeTruthy();",
  '});',
);

export const A33_PRUEBAS: LiveCodeConfig = {
  title: 'Pruebas sin teléfono con @ng-native/testing',
  steps: [
    {
      caption: 'La plantilla trae esta prueba. render, screen y userEvent son como los de Testing Library (capítulo 22).',
      files: [PRUEBA],
      active: 'src/app/app.test.ts',
      highlight: [0, 5],
    },
    {
      caption: 'Busca el botón por su rol y su nombre (gracias a accessibilityRole), lo toca con press y revisa el texto nuevo.',
      files: [PRUEBA],
      active: 'src/app/app.test.ts',
      highlight: [7, 9],
    },
    {
      caption: 'npm test la corre en Node, contra un teléfono simulado por software: no hace falta abrir nada. No se ejecutó al escribir este capítulo.',
      files: [PRUEBA, f(TERMINAL, '$ npm test')],
      active: TERMINAL,
      highlight: [0],
    },
  ],
};

// Tema 8: el error más común.
export const A33_ERROR: LiveCodeConfig = {
  title: 'El error más común: escribir como en el navegador',
  steps: [
    {
      caption: 'Etiquetas en mayúscula, como en React: <View> no coincide con ningún selector. Según la plantilla, la construcción falla.',
      files: [f('template', '<View>', '  <Text>Panadería La Espiga</Text>', '</View>')],
      active: 'template',
      highlight: [0, 1, 2],
      previewError: '<View> no coincide con ningún componente: la construcción falla (según la documentación de la plantilla).',
    },
    {
      caption: 'Etiquetas del navegador: <button>, <input> y (click) no existen en el teléfono.',
      files: [f('template', '<button (click)="agregar()">Agregar</button>')],
      active: 'template',
      highlight: [0],
    },
    {
      caption: 'Lo correcto: en minúscula, importadas en imports, con eventos nativos. Si olvidas el import, la documentación avisa que se dibuja una caja vacía sin error.',
      files: [f('template', '<pressable accessibilityRole="button" (press)="agregar()">', '  <text>Agregar</text>', '</pressable>')],
      active: 'template',
      highlight: [0, 1, 2],
      preview: TELEFONO('Panadería La Espiga', 'Agregar'),
    },
  ],
};
