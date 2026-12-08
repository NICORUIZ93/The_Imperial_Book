# Módulo 33: Angular Native (opcional)

**Objetivo:** conocer Angular Native, un proyecto que dibuja componentes Angular como vistas nativas de iOS y Android, crear una aplicación con su plantilla y saber qué cambia respecto a Angular en el navegador.

**Fuente:** la plantilla oficial `@ng-native/template` versión 0.33.0 (diciembre de 2026), su README y su guía `AGENTS.md`. El código de este capítulo está copiado de esa plantilla, que se descargó de npm el 8 de diciembre de 2026 solo para leerla. **No se probó en un teléfono ni en un simulador**, ni se instalaron sus dependencias: lo que muestran las animaciones a la derecha es el resultado que describe la documentación del proyecto. Si algo no sale igual, manda esa documentación.

En cada ejemplo, el último paso tiene el código completo: escríbelo en tu aplicación (carpeta `src/app` del proyecto creado con la plantilla) y guarda; tu teléfono debería verse igual.

## Aprende construyendo

### Tema 1: Qué es Angular Native · Avanzado · 15 min

#### Explicación

En el navegador, Angular dibuja HTML. **Angular Native** dibuja **vistas nativas**: las piezas propias de iOS y Android, las mismas que usa una aplicación hecha con las herramientas del teléfono. Escribes componentes, signals y rutas como en este curso; lo que cambia son las etiquetas.

Está en **alfa** (versiones 0.x): sus autores avisan que su forma de uso puede cambiar entre versiones. Es un proyecto de la comunidad, no del equipo de Angular. Por eso este capítulo es opcional.

#### Ejemplos

```animacion
a33-que-es
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Tres formas de llevar Angular al teléfono
paso: **Una página web dentro de una aplicación** (Capacitor o Ionic): un navegador escondido muestra tu Angular de siempre, con el mismo HTML.
paso: **Vistas nativas con Angular Native:** no hay navegador ni HTML; cada etiqueta se vuelve una pieza nativa, sobre el motor de dibujo de React Native.
paso: **La diferencia que se nota:** con vistas nativas, las listas, los botones y el desplazamiento se comportan como en las demás aplicaciones del teléfono.
```

```pasos
titulo: Ejemplo 2 · Lo que pide la plantilla 0.33.0
paso: Angular 22 (el de este curso) y TypeScript 6.
paso: Expo 58 y React Native 0.88.1. **Expo** es la herramienta que crea, arranca y empaqueta la aplicación del teléfono.
paso: Para probar en tu teléfono basta la aplicación **Expo Go** (App Store o Google Play). Para empezar no hace falta Xcode ni Android Studio.
```

### Tema 2: Crear el proyecto con @ng-native/template · Avanzado · 20 min

#### Explicación

La **plantilla** `@ng-native/template` es el punto de partida oficial: `create-expo-app` la copia y deja un proyecto con un componente `App` que cuenta toques. `npm start` arranca **Metro**, el servidor de desarrollo de React Native, que muestra un código QR para abrir la aplicación en el teléfono con Expo Go.

#### Ejemplos

```animacion
a33-crear
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Crear y abrir el proyecto
paso: En la terminal: `npx create-expo-app@latest mi-app --template @ng-native/template`.
paso: Entra a la carpeta: `cd mi-app`.
paso: Arranca: `npm start`. En la terminal aparece un código QR.
paso: Escanéalo con Expo Go (teléfono y computador en la misma red Wi-Fi). Según la documentación, abre con el texto «Angular, natively» y un botón azul.
```

```pasos
titulo: Ejemplo 2 · Los comandos que trae
paso: `npm run ios` y `npm run android` abren directo el simulador de iOS o el emulador de Android, si los tienes instalados.
paso: `npm test` corre la prueba de ejemplo en Node, sin teléfono (tema 7).
paso: `npm run web` no sirve aquí: la plantilla está hecha para iOS y Android, y ese comando solo lo avisa y termina.
```

### Tema 3: Componentes nativos: view, text y pressable · Avanzado · 20 min

#### Explicación

Cada etiqueta nativa es un **componente** de Angular que se importa de `@ng-native/components` y se pone en `imports`. Las más usadas: `<view>` (una caja, como un `div`), `<text>` (todo texto va dentro de uno), `<pressable>` (algo que se toca), `<text-input>` (un campo), `<image>` y `<scroll-view>`. Se escriben en minúscula.

#### Ejemplos

```animacion
a33-componentes
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Leer el componente de la plantilla
paso: En `src/app/app.ts`: `imports: [Pressable, SafeAreaProvider, SafeAreaView, Text, View]`, desde `@ng-native/components`.
paso: `<safe-area-view>` deja el contenido fuera de la muesca y de la barra de estado del teléfono.
paso: El botón: `<pressable accessibilityRole="button" class="button" (press)="count.set(count() + 1)">` con un `<text class="label">Tapped {{ count() }} times</text>` adentro.
paso: `count = signal(0)` y `{{ count() }}` son los del capítulo 10: el mismo Angular de siempre.
```

```pasos
titulo: Ejemplo 2 · Cambiarlo a la panadería
paso: Cambia `Angular, natively` por `Panadería La Espiga` y guarda: según la documentación, el teléfono se actualiza solo.
paso: Cambia el texto del botón por `Pedidos: {{ count() }}`.
paso: Toca el botón tres veces: debería decir «Pedidos: 3».
```

### Tema 4: Eventos nativos: (press) y (changeText) · Avanzado · 15 min

#### Explicación

En el teléfono no hay mouse: los **eventos** son los del teléfono. `(press)` en un `<pressable>` reemplaza a `(click)`. En un `<text-input>`, `[(value)]` une el campo a un signal en las dos direcciones, y `(changeText)` avisa cada vez que cambia el texto, en lugar de `(input)`.

#### Ejemplos

```animacion
a33-eventos
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Un campo de texto
paso: En `imports`: `[Text, TextInput, View]`.
paso: En la clase: `nombre = signal('');`.
paso: En el template: `<text-input [(value)]="nombre" />` y debajo `<text>Hola, {{ nombre() }}</text>`.
paso: Escribe «Ana» en el campo: debajo se lee «Hola, Ana».
```

```pasos
titulo: Ejemplo 2 · Navegación y datos en el teléfono
paso: Las rutas son las de `@angular/router`, sobre pilas y pestañas nativas: `provideNativeRouter(routes)` de `@ng-native/router` y `<native-stack-outlet />` en el template.
paso: Para HTTP se usa `provideNativeHttpClient()` de `@ng-native/platform/http`, no `provideHttpClient()`.
paso: Los formularios son Signal Forms (capítulo 21): `[formField]` funciona en `<text-input>` y en `<switch>`.
```

### Tema 5: Estilos con CSS · Avanzado · 15 min

#### Explicación

El `styles` de un componente es **CSS de verdad**, que se compila al construir y se convierte en estilos nativos. Entiende clases, `:host`, `@media`, variables y transiciones. La gran diferencia: todo es **flex en columna** por defecto, como en React Native, y no existen `float` ni `::before`.

#### Ejemplos

```animacion
a33-estilos
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · El botón azul de la plantilla
paso: `.button { align-items: center; padding: 14px; border-radius: 10px; background-color: #3b6ef5; }`.
paso: `.label { color: #ffffff; font-size: 16px; font-weight: 600; }` pinta el texto del botón.
paso: Cambia `#3b6ef5` por el café de la panadería, `#8a4b08`, y guarda.
```

```pasos
titulo: Ejemplo 2 · Modo oscuro y tamaño
paso: La plantilla trae `@media (prefers-color-scheme: dark) { .screen { background-color: #101014; } }`.
paso: Pon el teléfono en modo oscuro: según la documentación, el fondo cambia sin reiniciar la aplicación.
paso: Un componente que debe llenar el espacio que le dan necesita `:host { flex: 1; }`; sin eso, una lista adentro puede quedar con altura cero.
```

### Tema 6: Accesibilidad: accessibilityRole y accessibilityLabel · Avanzado · 10 min

#### Explicación

En el teléfono, la accesibilidad (capítulo 30) se da con **propiedades**: `accessibilityRole` dice qué es un elemento («button») y `accessibilityLabel` le da nombre. Según la documentación, también entiende `role` y los `aria-*` más comunes como alias. El lector de pantalla del teléfono y las pruebas con `getByRole` los leen.

#### Ejemplos

```animacion
a33-accesibilidad
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Un botón con nombre
paso: Un botón que solo muestra «+»: `<pressable accessibilityRole="button" (press)="agregar()"><text>+</text></pressable>`.
paso: Agrega `accessibilityLabel="Agregar pan de bono"` al `<pressable>`.
paso: El lector del teléfono anuncia «Agregar pan de bono, botón», igual que `aria-label` en el navegador.
```

### Tema 7: Pruebas con @ng-native/testing · Avanzado · 15 min

#### Explicación

La plantilla trae una prueba en `src/app/app.test.ts` hecha con **@ng-native/testing**: se escribe como Testing Library (capítulo 22) y corre con Vitest en Node, contra una capa nativa simulada, sin teléfono. Para probar en un simulador real existen `npx vitest --project ios` y `--project android`, que necesitan Xcode o el SDK de Android.

#### Ejemplos

```animacion
a33-pruebas
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Leer la prueba de la plantilla
paso: `await render(App);` dibuja el componente.
paso: `await userEvent.setup().press(screen.getByRole('button', { name: 'Tapped 0 times' }));` lo toca como una persona.
paso: `expect(screen.getByText('Tapped 1 times')).toBeTruthy();` revisa que contó el toque.
paso: Se corre con `npm test`. Al escribir este capítulo no se ejecutó.
```

```pasos
titulo: Ejemplo 2 · Ajustarla a la panadería
paso: Si cambiaste el botón a `Pedidos: {{ count() }}`, la prueba vieja debería fallar: ya no hay un botón «Tapped 0 times».
paso: Cambia la búsqueda por `screen.getByRole('button', { name: 'Pedidos: 0' })`.
paso: Cambia la revisión por `screen.getByText('Pedidos: 1')`.
```

### Tema 8: El error más común · Avanzado · 10 min

#### Explicación

Escribir como en el navegador. En Angular Native no hay HTML ni `document`: no existen `<button>`, `<input>`, `<a>`, `<img>` ni `(click)`. Y las etiquetas van en minúscula: la plantilla avisa en un comentario que `<View>` (como en React) no coincide con ningún componente y hace fallar la construcción.

#### Ejemplos

```animacion
a33-error
```

Más ejemplos, de a un escalón:

```pasos
titulo: Lo que cambia respecto al navegador
paso: **Minúscula e importada.** `<view>`, `<text>`, `<pressable>`, cada una en `imports`. Si olvidas el import, según la documentación se dibuja una caja vacía, sin avisar.
paso: **Eventos del teléfono.** `(press)` en vez de `(click)`; `(changeText)` o `[(value)]` en un `<text-input>` en vez de `(input)`.
paso: **Sin `document`, `window` ni `localStorage`.** No hay DOM: lo del navegador que usaste en el curso para guardar datos no está.
paso: **Sin comillas invertidas dentro de un template en línea**, ni siquiera en un comentario: cierran el texto del template y la construcción falla con un error confuso.
```
