# Módulo 29: SSR e hidratación

**Objetivo:** agregar SSR a la panadería, entender los archivos que crea, hidratar la página (completa o por partes), evitar pedir los datos dos veces, elegir cómo se arma cada ruta y no usar en el servidor lo que solo existe en el navegador.

**Fuente:** documentación oficial de Angular 22 (angular.dev). Probado el 8 de diciembre de 2026 con Angular 22.3 y `@angular/ssr` 22.3.0: el esquema de `ng add` (con `--skip-install`, porque en el laboratorio no se instalan paquetes), la construcción y el servidor, el error de `allowedHosts`, la hidratación, `hydrate on viewport`, la caché de transferencia, `TransferState`, los modos de render y el error de `localStorage`. `ng new --ssr` no se pudo correr aquí; usa el mismo esquema.

En cada ejemplo, el último paso tiene el código completo: escríbelo en tu aplicación (carpeta `src/app`, capítulo 0) y guarda; tu página debe verse igual.

## Aprende construyendo

### Tema 1: ng new --ssr y ng add @angular/ssr · Básico · 15 min

#### Explicación

Sin SSR, el servidor entrega un `index.html` casi vacío y el navegador arma la página con JavaScript. Con **SSR** (Server-Side Rendering, renderizado en el servidor), un programa en Node arma el HTML completo antes de enviarlo: se ve más rápido y los buscadores leen el contenido. Una aplicación nueva se crea con `ng new tienda --ssr`; a una que ya existe se le agrega con `ng add @angular/ssr`.

#### Ejemplos

```animacion
a29-ng-add
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Lo que cambia en package.json
paso: Aparecen tres paquetes nuevos: `@angular/platform-server`, `@angular/ssr` y `express`, el servidor web de Node que usa `server.ts`.
paso: Aparece el script `"serve:ssr:mi-primera-app": "node dist/mi-primera-app/server/server.mjs"`.
paso: En `angular.json` aparecen `"server"`, `"outputMode": "server"`, `"security"` y `"ssr": { "entry": "src/server.ts" }`.
```

```pasos
titulo: Ejemplo 2 · Qué hace server.ts
paso: Crea un servidor Express y un `AngularNodeAppEngine`, el motor que arma las páginas.
paso: Primero entrega los archivos de la carpeta `browser` (JavaScript, CSS, imágenes) con `express.static`.
paso: Cualquier otra dirección se la pasa a `angularApp.handle(req)`, que arma la página de esa ruta.
paso: Escucha en el puerto de la variable `PORT` o, si no hay, en el 4000.
```

### Tema 2: Construir y servir con SSR · Básico · 15 min

#### Explicación

Con SSR, `ng build` crea dos programas: el del navegador, en `dist/<app>/browser`, y el del servidor, en `dist/<app>/server`. Además **prerenderiza**: arma por adelantado el HTML de las rutas y lo guarda como archivos. Por seguridad, el servidor solo responde a los nombres de dominio que pongas en `allowedHosts`; con la lista vacía, responde 400 a todo.

#### Ejemplos

```animacion
a29-servir
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Permitir el dominio de producción
paso: Cuando publiques la tienda en `laespiga.co`, agrega ese nombre: `"allowedHosts": ["localhost", "laespiga.co"]`.
paso: Vuelve a correr `ng build`: la lista queda guardada dentro del programa del servidor.
paso: Si en el servidor no puedes volver a construir, la variable de entorno `NG_ALLOWED_HOSTS` también la define.
```

### Tema 3: provideClientHydration · Intermedio · 15 min

#### Explicación

La **hidratación** (hydration) es el paso en que Angular, ya en el navegador, toma el HTML que mandó el servidor y le conecta los eventos y los signals, sin borrarlo ni volver a dibujarlo. Se activa con `provideClientHydration()` en `app.config.ts`. En Angular 22, `withIncrementalHydration()` está marcada como obsoleta porque ya viene activada, y con ella el **event replay** (repetición de eventos): un clic hecho antes de hidratar se ejecuta después.

#### Ejemplos

```animacion
a29-hidratacion
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Leer el mensaje de la consola
paso: Construye en modo desarrollo: `ng build --configuration development`, y abre la página servida.
paso: En la consola (F12) busca la línea que empieza con `Angular hydrated`.
paso: «2 component(s)… 0 component(s) were skipped» quiere decir que los dos componentes se aprovecharon del servidor y ninguno se tuvo que rehacer.
```

```pasos
titulo: Ejemplo 2 · Apagar algo que viene activado
paso: `provideClientHydration(withNoIncrementalHydration())` apaga la hidratación por partes.
paso: `provideClientHydration(withNoHttpTransferCache())` apaga la caché de transferencia del tema 5.
paso: Úsalos solo si algo falla: lo normal es dejar `provideClientHydration()` sin nada.
```

### Tema 4: @defer (hydrate on ...) · Intermedio · 15 min

#### Explicación

La **hidratación incremental** (incremental hydration) hidrata la página por partes. Con `@defer (hydrate on viewport)`, el servidor arma el bloque y la persona lo ve de inmediato, pero su JavaScript se descarga y se conecta solo cuando el bloque aparece en pantalla. Otros momentos: `hydrate on interaction` (al tocarlo), `hydrate on idle`, `hydrate on timer(5s)` y `hydrate never` (nunca, para lo que no tiene botones).

#### Ejemplos

```animacion
a29-hydrate-on
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Hidratar al tocar
paso: Cambia `@defer (hydrate on viewport)` por `@defer (hydrate on interaction)`.
paso: Las opiniones se ven desde el principio, armadas en el servidor.
paso: El código del botón «Me gusta» se descarga cuando la persona lo toca, y ese primer clic se repite cuando el código llega.
```

```pasos
titulo: Ejemplo 2 · La diferencia con @defer (on viewport)
paso: `@defer (on viewport)` muestra el `@placeholder` y arma el bloque en el navegador al bajar.
paso: `@defer (hydrate on viewport)` muestra el bloque completo desde el servidor y solo lo activa al bajar.
paso: Con SSR, usa `hydrate`: la persona ve el contenido sin esperar.
```

### Tema 5: Caché de transferencia de HttpClient · Intermedio · 15 min

#### Explicación

Con SSR, la petición de datos se haría dos veces: una en el servidor al armar la página y otra en el navegador al hidratar. La **caché de transferencia** (HTTP transfer cache) lo evita: el servidor guarda las respuestas dentro del HTML, en un `<script id="ng-state">`, y en el navegador `HttpClient` las toma de ahí. `httpResource` usa `HttpClient` por dentro, así que también la aprovecha. Viene activada con `provideClientHydration()`.

#### Ejemplos

```animacion
a29-transfer-cache
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Comprobarlo con HttpClient
paso: En `app.config.ts` agrega `provideHttpClient(withFetch())`.
paso: En Inicio, cambia el `httpResource` por `productos = toSignal(inject(HttpClient).get<Producto[]>('/productos.json'), { initialValue: [] });` y en la plantilla usa `productos()`.
paso: Abre F12, pestaña «Red», y recarga: tampoco aparece `productos.json`. La caché funciona igual con `HttpClient`.
```

### Tema 6: TransferState · Avanzado · 15 min

#### Explicación

**TransferState** es la caja donde viaja la caché del tema anterior, y también la puedes usar tú para cualquier dato. `makeStateKey` crea una llave con nombre; en el servidor, `estado.set(llave, valor)` guarda el dato en el HTML; en el navegador, `estado.get(llave, valorPorDefecto)` lo lee. Sirve para algo calculado en el servidor que no viene de una petición HTTP.

#### Ejemplos

```animacion
a29-transfer-state
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Saber dónde está corriendo el código
paso: `isPlatformServer(inject(PLATFORM_ID))` es `true` en el servidor y `false` en el navegador.
paso: `isPlatformBrowser(inject(PLATFORM_ID))` es lo contrario. Los dos se importan de `@angular/common`.
paso: En el ejemplo, la hora se calcula solo en el servidor; el navegador la recibe por TransferState.
```

### Tema 7: Modos de render por ruta: RenderMode · Intermedio · 20 min

#### Explicación

En `app.routes.server.ts`, cada ruta elige su **modo de render**. `RenderMode.Prerender` arma la página una vez, al construir (para lo que casi no cambia, como el inicio). `RenderMode.Server` la arma en el servidor en cada visita (para lo que cambia, como un producto con su precio del día). `RenderMode.Client` no la arma en el servidor: llega vacía y la arma el navegador, como sin SSR.

#### Ejemplos

```animacion
a29-render-mode
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Prerenderizar una ruta con parámetros
paso: Pon `{ path: 'producto/:id', renderMode: RenderMode.Prerender }` antes de la regla `'**'`.
paso: `ng build` falla: ``The 'producto/:id' route uses prerendering and includes parameters, but 'getPrerenderParams' is missing.``
paso: Agrega a esa regla `async getPrerenderParams() { return [{ id: '1' }, { id: '2' }, { id: '3' }]; }`.
paso: Ahora `ng build` dice `Prerendered 4 static routes.` y crea `browser/producto/1/index.html`, `2` y `3`.
```

### Tema 8: El error más común: localStorage y window en el servidor · Intermedio · 15 min

#### Explicación

El servidor corre en Node, no en un navegador: allí no existen `window`, `document` ni `localStorage`. Si un componente los usa al crearse, el servidor falla con `ReferenceError: localStorage is not defined`. La solución es mover ese código a `afterNextRender`, que solo corre en el navegador, después de dibujar la página.

#### Ejemplos

```animacion
a29-localstorage
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Comprobar la solución
paso: En la consola del navegador (F12): `localStorage.setItem('cantidad', '3')`.
paso: Abre `/pedido`. El HTML que mandó el servidor dice «Llevas 0 productos.».
paso: Al terminar de cargar, `afterNextRender` lee el valor guardado y la página dice «Llevas 3 productos.».
```
