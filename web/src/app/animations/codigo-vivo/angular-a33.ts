import { LiveCodeConfig, LiveFile, TERMINAL } from './codigo-vivo-model';

// Capítulo 33 de Angular (opcional): Angular Native. Probado el 8 dic 2026 en /tmp/stage/lab-f32:
// se creó el proyecto con npx create-expo-app@latest mi-app --template @ng-native/template (0.33.0,
// Angular 22.3.2, Expo 58.1.1, React Native 0.88.1), se instalaron sus dependencias y cada código
// se comprobó con npm test / npx vitest run --project node (pruebas en Node contra un teléfono
// simulado por software; screen.debug() imprime el árbol de vistas nativas) y con npm run typecheck.
// Las salidas de la terminal son las de esas pruebas. NO se abrió un teléfono ni un simulador: cómo
// se ve en pantalla (colores, modo oscuro, lector de pantalla) se comprueba en el simulador.

const f = (name: string, ...lines: string[]): LiveFile => ({ name, code: lines.join('\n') });

/** El componente de la panadería (tema 3), con el color del botón que se pida. */
const PANADERIA = (color = '#3b6ef5', etiquetaView = 'view', oscuro = false) => f('src/app/app.ts',
  "import { Component, signal } from '@angular/core';",
  "import { Pressable, Text, View } from '@ng-native/components';",
  '',
  '@Component({',
  "  selector: 'app-root',",
  '  imports: [Pressable, Text, View],',
  '  template: `',
  `    <${etiquetaView} class="body">`,
  '      <text class="title">Panadería La Espiga</text>',
  '      <pressable accessibilityRole="button" class="button" (press)="count.set(count() + 1)">',
  '        <text class="label">Pedidos: {{ count() }}</text>',
  '      </pressable>',
  `    </${etiquetaView}>`,
  '  `,',
  '  styles: `',
  '    :host { flex: 1; }',
  '    .body { flex: 1; justify-content: center; gap: 12px; padding: 24px; }',
  '    .title { font-size: 28px; font-weight: 700; }',
  `    .button { align-items: center; padding: 14px; border-radius: 10px; background-color: ${color}; }`,
  '    .label { color: #ffffff; font-size: 16px; font-weight: 600; }',
  ...(oscuro ? ['    @media (prefers-color-scheme: dark) {', '      .body { background-color: #101014; }', '      .title { color: #ffffff; }', '    }'] : []),
  '  `,',
  '})',
  'export class App {',
  '  protected readonly count = signal(0);',
  '}',
);

/** Árbol de vistas nativas que imprimió screen.debug() para PANADERIA con n toques. */
const ARBOL_PANADERIA = (n: number) => [
  'View', '  View', '    Paragraph', '      RawText "Panadería La Espiga"',
  '    View accessibilityRole="button"', '      Paragraph', `        RawText "Pedidos: ${n}"`,
  ' Test Files  1 passed (1)',
];

const VER = 'npx vitest run --project node --silent=false src/app/ver.test.ts';

// Tema 1: qué es Angular Native.
const WEB = f('web: app.html', '<h1>Panadería La Espiga</h1>', '<button (click)="count.set(count() + 1)">Pedidos: {{ count() }}</button>');

export const A33_QUE_ES: LiveCodeConfig = {
  title: 'Angular Native: el mismo Angular, vistas del teléfono',
  steps: [
    {
      caption: 'En el navegador, Angular dibuja HTML: un <h1> y un <button> con (click).',
      files: [WEB],
      active: 'web: app.html',
      preview: '<h1>Panadería La Espiga</h1><span class="cv-btn-falso">Pedidos: 0</span>',
    },
    {
      caption: 'En Angular Native, las líneas 8 a 12 usan <view>, <text> y <pressable>. A la derecha, las vistas nativas que recibe el teléfono (impresas por la prueba): no hay HTML.',
      files: [WEB, PANADERIA()],
      active: 'src/app/app.ts',
      highlight: [7, 8, 9, 10, 11],
      output: { cmd: VER, lines: ARBOL_PANADERIA(0) },
    },
    {
      caption: 'Las versiones que instaló la plantilla: Angular 22.3 (el del curso) y Angular Native 0.33.0, todavía en alfa.',
      files: [f('package.json', '"dependencies": {', '  "@ng-native/components": "0.33.0",', '  "@angular/core": "^22.0.0",', '  "expo": "~58.1.0",', '  "react-native": "0.88.1"', '}')],
      active: 'package.json',
      highlight: [1, 2],
      output: { cmd: 'npm ls @ng-native/components @angular/core expo react-native --depth=0', lines: [
        'mi-app@1.0.0 /tmp/stage/lab-f32/mi-app',
        '+-- @angular/core@22.3.2',
        '+-- @ng-native/components@0.33.0',
        '+-- expo@58.1.1',
        '`-- react-native@0.88.1',
      ] },
    },
  ],
};

// Tema 2: crear el proyecto con la plantilla.
const PLANTILLA = f('src/app/app.ts',
  "import { Component, inject, signal } from '@angular/core';",
  "import { Pressable, SafeAreaProvider, SafeAreaView, Text, View } from '@ng-native/components';",
  "import { StatusBar } from '@ng-native/device';",
  '',
  '@Component({',
  '  imports: [Pressable, SafeAreaProvider, SafeAreaView, Text, View],',
  "  selector: 'app-root',",
  '  template: `',
  '    <safe-area-provider>',
  '      <safe-area-view class="screen">',
  '        <view class="body">',
  '          <text class="title">Angular, natively</text>',
  '          <text class="hint">Real native views. React is never in the render path.</text>',
  '',
  '          <pressable accessibilityRole="button" class="button" (press)="count.set(count() + 1)">',
  '            <text class="label">Tapped {{ count() }} times</text>',
  '          </pressable>',
  '        </view>',
  '      </safe-area-view>',
  '    </safe-area-provider>',
  '  `,',
  '})',
  'export class App {',
  '  protected readonly count = signal(0);',
  '',
  '  constructor() {',
  "    inject(StatusBar).set({ style: 'auto' });",
  '  }',
  '}',
);
const VER_TEST = f('src/app/ver.test.ts',
  "import { render, screen } from '@ng-native/testing';",
  "import { test } from 'vitest';",
  "import { App } from './app.ts';",
  '',
  "test('ver lo que recibe el teléfono', async () => {",
  '  await render(App);',
  '  screen.debug();',
  '});',
);

export const A33_CREAR: LiveCodeConfig = {
  title: 'Crear la aplicación con @ng-native/template',
  steps: [
    {
      caption: 'create-expo-app copia la plantilla de Angular Native e instala sus 596 paquetes.',
      files: [f(TERMINAL, '$ npx create-expo-app@latest mi-app --template @ng-native/template')],
      active: TERMINAL,
      output: { cmd: 'npx create-expo-app@latest mi-app --template @ng-native/template', lines: [
        'Creating mi-app using the @ng-native/template template.',
        '✔ Downloaded and extracted project files.',
        'added 596 packages, and audited 597 packages in 2m',
        '✅ Your project is ready!',
      ] },
    },
    {
      caption: 'Línea 6 de package.json: npm test corre las pruebas en Node, sin teléfono. La de la plantilla pasa.',
      files: [f('package.json', '"scripts": {', '  "start": "expo start",', '  "android": "expo start --android",', '  "ios": "expo start --ios",', '  "typecheck": "node metro.config.js && ngc -p tsconfig.json --noEmit",', '  "test": "vitest run --project node"', '}')],
      active: 'package.json',
      highlight: [5],
      output: { cmd: 'npm test', lines: ['> vitest run --project node', ' Test Files  1 passed (1)', '      Tests  1 passed (1)'] },
    },
    {
      caption: 'Una prueba con screen.debug() (línea 7) imprime las vistas nativas del componente de la plantilla: su título, su texto y su botón.',
      files: [PLANTILLA, VER_TEST],
      active: 'src/app/ver.test.ts',
      highlight: [6],
      output: { cmd: VER, lines: [
        'View', '  RNCSafeAreaProvider', '    RNCSafeAreaView', '      View', '        Paragraph',
        '          RawText "Angular, natively"', '        Paragraph',
        '          RawText "Real native views. React is never in the render path."',
        '        View accessibilityRole="button"', '          Paragraph', '            RawText "Tapped 0 times"',
        ' Test Files  1 passed (1)',
      ] },
    },
  ],
};

// Tema 3: componentes nativos.
const TRES = f('src/app/tres.test.ts',
  "import { render, screen, userEvent } from '@ng-native/testing';",
  "import { test } from 'vitest';",
  "import { App } from './app.ts';",
  '',
  "test('tres toques', async () => {",
  '  await render(App);',
  '  const usuario = userEvent.setup();',
  "  await usuario.press(screen.getByRole('button'));",
  "  await usuario.press(screen.getByRole('button'));",
  "  await usuario.press(screen.getByRole('button'));",
  '  screen.debug();',
  '});',
);

export const A33_COMPONENTES: LiveCodeConfig = {
  title: 'Componentes nativos: view, text y pressable',
  steps: [
    {
      caption: 'La panadería: <view> llega al teléfono como View, cada <text> como Paragraph. Los tres se importan en la línea 2.',
      files: [PANADERIA()],
      active: 'src/app/app.ts',
      highlight: [1, 5],
      output: { cmd: VER, lines: ARBOL_PANADERIA(0) },
    },
    {
      caption: 'Una prueba toca el <pressable> tres veces (líneas 8 a 10): (press) sube el signal y el texto dice «Pedidos: 3».',
      files: [PANADERIA(), TRES],
      active: 'src/app/tres.test.ts',
      highlight: [7, 8, 9],
      output: { cmd: 'npx vitest run --project node --silent=false src/app/tres.test.ts', lines: ARBOL_PANADERIA(3) },
    },
    {
      caption: 'Tu turno: toca el botón. Los textos son los que comprobó la prueba; cómo luce en la pantalla se comprueba en el simulador.',
      files: [PANADERIA(), TRES],
      active: 'src/app/app.ts',
      highlight: [10],
      preview: '<div class="cv-celular"><p><b>Panadería La Espiga</b></p><p><span class="cv-btn-falso">Pedidos: %n%</span></p></div>%controles%',
      controls: [{ kind: 'boton', text: 'Tocar el botón', op: 'sumar' }],
    },
  ],
};

// Tema 4: eventos nativos.
const CAMPO = (conCambios: boolean) => f('src/app/app.ts',
  "import { Component, signal } from '@angular/core';",
  "import { Text, TextInput, View } from '@ng-native/components';",
  '',
  '@Component({',
  "  selector: 'app-root',",
  '  imports: [Text, TextInput, View],',
  '  template: `',
  '    <view class="body">',
  conCambios
    ? '      <text-input placeholder="Tu nombre" [(value)]="nombre" (changeText)="cambios.set(cambios() + 1)" />'
    : '      <text-input placeholder="Tu nombre" [(value)]="nombre" />',
  '      <text>Hola, {{ nombre() }}</text>',
  ...(conCambios ? ['      <text>Cambios: {{ cambios() }}</text>'] : []),
  '    </view>',
  '  `,',
  '})',
  'export class App {',
  "  protected readonly nombre = signal('');",
  ...(conCambios ? ['  protected readonly cambios = signal(0);'] : []),
  '}',
);
const ESCRIBIR = 'npx vitest run --project node --silent=false src/app/escribir.test.ts';

export const A33_EVENTOS: LiveCodeConfig = {
  title: 'Eventos nativos: (press) y el campo de texto',
  steps: [
    {
      caption: 'Línea 10: en el teléfono no hay clic sino toque. (press) en un <pressable> reemplaza a (click); tres toques, «Pedidos: 3».',
      files: [PANADERIA()],
      active: 'src/app/app.ts',
      highlight: [9],
      output: { cmd: 'npx vitest run --project node --silent=false src/app/tres.test.ts', lines: ARBOL_PANADERIA(3) },
    },
    {
      caption: 'Otro componente: <text-input> con [(value)] (línea 9) une el campo al signal nombre. La prueba escribió «Ana» y el saludo cambió.',
      files: [CAMPO(false)],
      active: 'src/app/app.ts',
      highlight: [8, 9, 14],
      output: { cmd: ESCRIBIR, lines: ['View', '  View', '    TextInput placeholder="Tu nombre" value="Ana"', '    Paragraph', '      RawText "Hola, Ana"', ' Test Files  1 passed (1)'] },
    },
    {
      caption: 'Línea 9: se agrega (changeText), que avisa en cada cambio. «Ana» son tres letras: «Cambios: 3».',
      files: [CAMPO(true)],
      active: 'src/app/app.ts',
      output: { cmd: ESCRIBIR, lines: ['View', '  View', '    TextInput placeholder="Tu nombre" value="Ana"', '    Paragraph', '      RawText "Hola, Ana"', '    Paragraph', '      RawText "Cambios: 3"', ' Test Files  1 passed (1)'] },
    },
    {
      caption: 'Tu turno: escribe tu nombre. Así se comporta [(value)]; cómo se ve el teclado del teléfono se comprueba en el simulador.',
      files: [CAMPO(true)],
      active: 'src/app/app.ts',
      highlight: [],
      preview: '<div class="cv-celular">%controles%<p>Hola, %valor%</p></div>',
      controls: [{ kind: 'campo', label: 'Tu nombre', placeholder: 'Tu nombre' }],
    },
  ],
};

// Tema 5: estilos.
const COLOR = 'npx vitest run --project node --silent=false src/app/color.test.ts';

export const A33_ESTILOS: LiveCodeConfig = {
  title: 'Estilos: CSS que se convierte en estilos nativos',
  steps: [
    {
      caption: 'Línea 19: el botón azul. Una prueba lee el estilo que recibió: el CSS se tradujo a rgb(59, 110, 245).',
      files: [PANADERIA()],
      active: 'src/app/app.ts',
      highlight: [18],
      output: { cmd: COLOR, lines: ['  borderBottomRightRadius: 10,', "  backgroundColor: 'rgb(59, 110, 245)',", "  accessibilityRole: 'button',", ' Test Files  1 passed (1)'] },
    },
    {
      caption: 'Línea 19: #3b6ef5 pasa a #8a4b08, el café de la panadería. El botón ahora recibe rgb(138, 75, 8).',
      files: [PANADERIA('#8a4b08')],
      active: 'src/app/app.ts',
      output: { cmd: COLOR, lines: ['  borderBottomRightRadius: 10,', "  backgroundColor: 'rgb(138, 75, 8)',", "  accessibilityRole: 'button',", ' Test Files  1 passed (1)', '      Tests  1 passed (1)'] },
    },
    {
      caption: 'Líneas 21 a 24: colores para el modo oscuro. Compila sin errores; el cambio al activar el modo oscuro se comprueba en el simulador.',
      files: [PANADERIA('#8a4b08', 'view', true)],
      active: 'src/app/app.ts',
      output: { cmd: 'npm run typecheck', lines: ['> node metro.config.js && ngc -p tsconfig.json --noEmit'] },
    },
  ],
};

// Tema 6: accesibilidad.
const MAS = (conNombre: boolean) => f('src/app/app.ts',
  "import { Component, signal } from '@angular/core';",
  "import { Pressable, Text, View } from '@ng-native/components';",
  '',
  '@Component({',
  "  selector: 'app-root',",
  '  imports: [Pressable, Text, View],',
  '  template: `',
  '    <view class="body">',
  '      <text>Panes de bono: {{ panes() }}</text>',
  conNombre
    ? '      <pressable accessibilityRole="button" accessibilityLabel="Agregar pan de bono" (press)="panes.set(panes() + 1)">'
    : '      <pressable accessibilityRole="button" (press)="panes.set(panes() + 1)">',
  '        <text>+</text>',
  '      </pressable>',
  '    </view>',
  '  `,',
  '})',
  'export class App {',
  '  protected readonly panes = signal(0);',
  '}',
);
const NOMBRE_TEST = f('src/app/nombre.test.ts',
  "import { render, screen, userEvent } from '@ng-native/testing';",
  "import { expect, test } from 'vitest';",
  "import { App } from './app.ts';",
  '',
  "test('el botón se llama «Agregar pan de bono»', async () => {",
  '  await render(App);',
  "  await userEvent.setup().press(screen.getByRole('button', { name: 'Agregar pan de bono' }));",
  "  expect(screen.getByText('Panes de bono: 1')).toBeTruthy();",
  '  screen.debug();',
  '});',
);
const NOMBRE = 'npx vitest run --project node --silent=false src/app/nombre.test.ts';

export const A33_ACCESIBILIDAD: LiveCodeConfig = {
  title: 'Accesibilidad en el teléfono: accessibilityRole y accessibilityLabel',
  steps: [
    {
      caption: 'Un botón que solo dice «+». accessibilityRole="button" (línea 10) dice que es un botón; el árbol lo muestra.',
      files: [MAS(false)],
      active: 'src/app/app.ts',
      highlight: [9],
      output: { cmd: VER, lines: ['View', '  View', '    Paragraph', '      RawText "Panes de bono: 0"', '    View accessibilityRole="button"', '      Paragraph', '        RawText "+"', ' Test Files  1 passed (1)'] },
    },
    {
      caption: 'La prueba busca el botón por su nombre, «Agregar pan de bono» (línea 7), como lo haría el lector de pantalla. No lo encuentra: su nombre es «+».',
      files: [MAS(false), NOMBRE_TEST],
      active: 'src/app/nombre.test.ts',
      highlight: [6],
      output: { cmd: NOMBRE, lines: [
        'Error: Unable to find a node with role "button" and name "Agregar pan de bono".',
        '    View accessibilityRole="button"', '      Paragraph', '        RawText "+"',
        ' Test Files  1 failed (1)',
      ] },
    },
    {
      caption: 'Línea 10: se agrega accessibilityLabel="Agregar pan de bono". La misma prueba ahora encuentra el botón y lo toca: «Panes de bono: 1».',
      files: [MAS(true), NOMBRE_TEST],
      active: 'src/app/app.ts',
      highlight: [9],
      output: { cmd: NOMBRE, lines: [
        'View', '  View', '    Paragraph', '      RawText "Panes de bono: 1"',
        '    View accessibilityRole="button" accessibilityLabel="Agregar pan de bono"', '      Paragraph', '        RawText "+"',
        ' Test Files  1 passed (1)',
      ] },
    },
  ],
};

// Tema 7: pruebas.
const PRUEBA = (panaderia: boolean) => f('src/app/app.test.ts',
  "import { render, screen, userEvent } from '@ng-native/testing';",
  "import { expect, test } from 'vitest';",
  "import { App } from './app.ts';",
  '',
  panaderia ? "test('cuenta los pedidos', async () => {" : "test('counts taps', async () => {",
  '  await render(App);',
  '',
  panaderia
    ? "  await userEvent.setup().press(screen.getByRole('button', { name: 'Pedidos: 0' }));"
    : "  await userEvent.setup().press(screen.getByRole('button', { name: 'Tapped 0 times' }));",
  '',
  panaderia ? "  expect(screen.getByText('Pedidos: 1')).toBeTruthy();" : "  expect(screen.getByText('Tapped 1 times')).toBeTruthy();",
  '});',
);

export const A33_PRUEBAS: LiveCodeConfig = {
  title: 'Pruebas sin teléfono con @ng-native/testing',
  steps: [
    {
      caption: 'La prueba de la plantilla, con el componente de la plantilla: busca el botón «Tapped 0 times», lo toca y espera «Tapped 1 times». Pasa.',
      files: [PLANTILLA, PRUEBA(false)],
      active: 'src/app/app.test.ts',
      output: { cmd: 'npm test', lines: [' Test Files  1 passed (1)', '      Tests  1 passed (1)'] },
    },
    {
      caption: 'Cambiamos app.ts por la panadería («Pedidos: 0»). La misma prueba falla: ese botón ya no existe.',
      files: [PANADERIA(), PRUEBA(false)],
      active: 'src/app/app.ts',
      output: { cmd: 'npm test', lines: [
        ' FAIL  |node| src/app/app.test.ts > counts taps',
        'Error: Unable to find a node with role "button" and name "Tapped 0 times".',
        '    View accessibilityRole="button"', '      Paragraph', '        RawText "Pedidos: 0"',
        ' Test Files  1 failed (1)',
      ] },
    },
    {
      caption: 'Líneas 8 y 10 de la prueba: ahora busca «Pedidos: 0» y espera «Pedidos: 1». Pasa.',
      files: [PANADERIA(), PRUEBA(true)],
      active: 'src/app/app.test.ts',
      output: { cmd: 'npm test', lines: [' Test Files  1 passed (1)', '      Tests  1 passed (1)'] },
    },
  ],
};

// Tema 8: el error más común.
const BOTON_WEB = f('src/app/app.ts',
  "import { Component, signal } from '@angular/core';",
  "import { Text, View } from '@ng-native/components';",
  '',
  '@Component({',
  "  selector: 'app-root',",
  '  imports: [Text, View],',
  '  template: `',
  '    <view class="body">',
  '      <text class="title">Panadería La Espiga</text>',
  '      <button (click)="count.set(count() + 1)">Pedidos: {{ count() }}</button>',
  '    </view>',
  '  `,',
  '})',
  'export class App {',
  '  protected readonly count = signal(0);',
  '}',
);

export const A33_ERROR: LiveCodeConfig = {
  title: 'El error más común: escribir como en el navegador',
  steps: [
    {
      caption: 'La panadería bien escrita: etiquetas en minúscula, importadas, con (press). El árbol tiene su botón.',
      files: [PANADERIA()],
      active: 'src/app/app.ts',
      output: { cmd: VER, lines: ARBOL_PANADERIA(0) },
    },
    {
      caption: 'Líneas 8 y 13: <View> en mayúscula, como en React. La prueba ni siquiera arranca.',
      files: [PANADERIA('#3b6ef5', 'View')],
      active: 'src/app/app.ts',
      highlight: [7, 12],
      output: { cmd: 'npx vitest run --project node src/app/ver.test.ts', lines: [
        'Error: /tmp/stage/lab-f32/mi-app/src/app/app.ts: element <View> is capitalized; element names in a template are lowercase, such as <view>.',
        ' Test Files  1 failed (1)',
      ] },
    },
    {
      caption: 'Línea 10: un <button> con (click), como en el navegador. Peor: la prueba pasa, pero el botón quedó como una caja vacía (View sin rol) que nunca responde.',
      files: [BOTON_WEB],
      active: 'src/app/app.ts',
      highlight: [9],
      output: { cmd: VER, lines: [
        '[angular-native] /tmp/stage/lab-f32/mi-app/src/app/app.ts: (click) on <button> is a DOM event and never fires on a device. Use (press) on a <pressable>, or <text pressable (press)="...">.',
        '[angular-native] <button> is not a known element: no component, directive or registered native view claims it, so it renders as an empty view. Check the spelling, or import the component that owns it.',
        'View', '  View', '    Paragraph', '      RawText "Panadería La Espiga"', '    View', '      Paragraph', '        RawText "Pedidos: 0"',
        ' Test Files  1 passed (1)',
      ] },
    },
  ],
};
