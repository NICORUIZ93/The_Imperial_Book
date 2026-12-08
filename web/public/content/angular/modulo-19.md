# Módulo 19 (opcional): Angular en el teléfono con Angular Native

**Objetivo:** conocer Angular Native, un proyecto que dibuja componentes Angular como vistas nativas de iOS y Android, crear una aplicación con su plantilla y saber en qué se diferencia de Angular en el navegador.

**Fuente:** la plantilla oficial `@ng-native/template` versión 0.33.0 (diciembre de 2026) y su documentación. Los archivos y comandos de este capítulo están copiados de esa plantilla. **No se probó en un teléfono** al escribir este capítulo: si algo no sale igual, manda lo que dice la documentación del proyecto.

Este capítulo es opcional. Angular Native está en **alfa**: sus propios autores avisan que su forma de uso puede cambiar entre versiones 0.x. No es de Google ni del equipo de Angular.

## Aprende construyendo

### Tema 1: Qué es y qué no es · Avanzado · 15 min

#### Explicación

En el navegador, Angular dibuja HTML. Angular Native dibuja **vistas nativas**: un `<view>` se vuelve una vista de iOS o de Android, como en una aplicación hecha con las herramientas del teléfono. Escribes componentes, signals y rutas como en este curso; lo que cambia son las etiquetas.

#### Ejemplos

```pasos
titulo: Ejemplo 1 · Tres formas de llevar Angular al teléfono
paso: **Una página web dentro de la aplicación** (Capacitor o Ionic): la aplicación es un navegador escondido que muestra tu Angular de siempre. Usa el mismo HTML.
paso: **Vistas nativas con Angular Native:** no hay navegador ni HTML; cada etiqueta se vuelve una pieza nativa del teléfono, sobre el motor de dibujo de React Native.
paso: **La diferencia que se nota:** con vistas nativas, las listas, los botones y el desplazamiento se comportan como en las demás aplicaciones del teléfono.
```

```pasos
titulo: Ejemplo 2 · Lo que pide la plantilla 0.33.0
paso: Angular 22 (el de este curso) y TypeScript 6.
paso: Expo 58 y React Native 0.88: Expo es la herramienta que crea, arranca y empaqueta la aplicación.
paso: Para probar en tu teléfono basta la aplicación **Expo Go** (App Store o Google Play). No hace falta Xcode ni Android Studio para empezar.
```

### Tema 2: Tu primera aplicación · Avanzado · 25 min

#### Explicación

La plantilla crea un proyecto con un componente `App` que cuenta toques. Se abre en el teléfono escaneando un código QR con Expo Go.

#### Ejemplos

```pasos
titulo: Ejemplo 1 · Crear y abrir el proyecto
paso: En la terminal: `npx create-expo-app@latest mi-app --template @ng-native/template`.
paso: Después: `cd mi-app` y `npm start`.
paso: En la terminal aparece un código QR: escanéalo con Expo Go en tu teléfono (en la misma red Wi-Fi que el computador). La aplicación abre con el texto «Angular, natively» y un botón azul.
```

```pasos
titulo: Ejemplo 2 · El componente que trae la plantilla
paso: En `src/app/app.ts`, los elementos se importan como componentes: `imports: [Pressable, SafeAreaProvider, SafeAreaView, Text, View]`, desde `@ng-native/components`.
paso: El botón: `<pressable accessibilityRole="button" class="button" (press)="count.set(count() + 1)"> <text class="label">Tapped {{ count() }} times</text> </pressable>`.
paso: `count = signal(0)` y `{{ count() }}` son los del capítulo 5. Toca el botón: «Tapped 1 times».
```

```pasos
titulo: Ejemplo 3 · Cambiarlo a tu gusto
paso: Cambia `Angular, natively` por `Panadería La Espiga` y guarda: el teléfono se actualiza solo.
paso: Cambia el texto del botón por `Pedidos: {{ count() }}`.
paso: Los estilos van en `styles`, con CSS: `.button { background-color: #3b6ef5; border-radius: 10px; }`. También entiende `@media (prefers-color-scheme: dark)` para el modo oscuro.
```

### Tema 3: El error más común · Avanzado · 15 min

#### Explicación

Escribir como en el navegador. En Angular Native no hay HTML del navegador: no existen `<button>`, `<input>`, `<a>` ni `(click)`.

#### Ejemplos

```pasos
titulo: Lo que cambia respecto al navegador
paso: **Etiquetas en minúscula e importadas.** `<view>`, `<text>`, `<pressable>`, `<text-input>`, `<image>`, cada una en `imports`. La plantilla avisa: `<View>` en mayúscula no coincide con ningún componente y la construcción falla.
paso: **Si olvidas el import,** la etiqueta se dibuja como una vista vacía, sin avisar.
paso: **Eventos del teléfono:** `(press)` en vez de `(click)`, y `(changeText)` en un `<text-input>` en vez de `(input)`.
paso: **El texto va dentro de `<text>`.** No hay `document` ni `window`: lo del capítulo 14 con `localStorage` no está; para guardar datos se usan los módulos de Expo.
```

```pasos
titulo: Probar sin teléfono
paso: La plantilla trae una prueba en `src/app/app.test.ts`: dibuja `App`, toca el botón «Tapped 0 times» y revisa que diga «Tapped 1 times».
paso: Se corre con `npm test`, en Node, contra un teléfono simulado: no hace falta abrir nada.
paso: Es la misma idea del capítulo 15: tocar como una persona y revisar el texto.
```
