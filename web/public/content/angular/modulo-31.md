# Módulo 31: Seguridad

**Objetivo:** entender cómo Angular te protege del ataque XSS, cuándo esa protección se puede apagar (y por qué casi nunca conviene), y cómo sumar capas del servidor: Content Security Policy con nonce, Trusted Types y la protección XSRF de HttpClient.

**Fuente:** documentación oficial de Angular 22 (angular.dev, guía de seguridad). Probado el 8 de diciembre de 2026 con Angular 22.3 en Chromium con Playwright: la interpolación, `[innerHTML]`, los enlaces `javascript:`, `bypassSecurityTrustHtml`, el error NG0904, la CSP con `ngCspNonce` y `CSP_NONCE`, Trusted Types con la cabecera real y `withXsrfConfiguration`. Los mensajes de la consola están copiados de esas pruebas.

En cada ejemplo, el último paso tiene el código completo: escríbelo en tu aplicación (carpeta `src/app`, capítulo 0) y guarda; tu página debe verse igual.

## Aprende construyendo

### Tema 1: XSS e interpolación {{ }} · Básico · 15 min

#### Explicación

**XSS** (cross-site scripting) es el ataque más común en la web: alguien escribe código donde se esperaba texto (un comentario, un nombre) y ese código se ejecuta en el navegador de otra persona, que puede perder su sesión o sus datos.

Angular trata todo dato como **no confiable** por defecto. La **interpolación** `{{ }}` convierte los signos `<` y `>` en texto: las etiquetas se ven escritas, nunca se ejecutan.

#### Ejemplos

```animacion
a31-interpolacion
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Un comentario con trampa
paso: En `app.ts`: `comentario = signal('<b>¡Buen producto!</b><img src="x" onerror="alert(1)">');`.
paso: En `app.html`: `<p>{{ comentario() }}</p>`.
paso: En la página se lee el texto completo, con sus `<b>` y su `onerror` a la vista. No sale ninguna alerta.
```

```pasos
titulo: Ejemplo 2 · Lo que escribe el usuario
paso: Cambia el dato por `comentario = signal('');`.
paso: En `app.html`, encima del párrafo: `<input (input)="comentario.set($any($event.target).value)" />`.
paso: Escribe `<script>alert(1)</script>` en el campo: el párrafo lo muestra como texto y no pasa nada más.
```

### Tema 2: [innerHTML] y el sanitizador · Básico · 15 min

#### Explicación

A veces sí quieres mostrar HTML (una descripción con negritas). `[innerHTML]` pone el texto como HTML, pero antes lo pasa por el **sanitizador**: la parte de Angular que limpia el HTML y quita lo que puede ejecutar código, como `<script>` o los atributos `on…`.

En modo desarrollo (`ng serve`) la consola avisa cuando quitó algo. En la versión de producción (`ng build`) el aviso no aparece, pero la limpieza se hace igual.

#### Ejemplos

```animacion
a31-innerhtml
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Mostrar el comentario como HTML
paso: Con el comentario del tema 1, en `app.html`: `<p [innerHTML]="comentario()"></p>`.
paso: Se ve «¡Buen producto!» en negrita. No sale ninguna alerta.
paso: En F12, pestaña Elementos, el párrafo quedó así: `<p><b>¡Buen producto!</b><img src="x"></p>`. La imagen sigue (rota), pero sin `onerror`.
```

```pasos
titulo: Ejemplo 2 · El aviso de la consola
paso: Con `ng serve`, abre F12, pestaña Consola.
paso: Aparece: `WARNING: sanitizing HTML stripped some content, see https://angular.dev/best-practices/security#preventing-cross-site-scripting-xss`.
paso: Ese aviso no es un error tuyo: es Angular contando que te protegió. Si sale con HTML que escribiste tú, revisa qué atributo usaste.
```

### Tema 3: URLs peligrosas: unsafe:javascript: · Básico · 10 min

#### Explicación

Una dirección que empieza con `javascript:` ejecuta código al tocar el enlace. Cuando enlazas `[href]` a un dato, Angular revisa la dirección: si es peligrosa, le antepone `unsafe:` y el navegador ya no la ejecuta. Las direcciones normales (`https://…`, `/productos`, `mailto:`) pasan sin cambios.

#### Ejemplos

```animacion
a31-url
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Un enlace que llega de afuera
paso: En `app.ts`: `enlace = signal('javascript:alert(1)');`.
paso: En `app.html`: `<a [href]="enlace()">Ver</a>`.
paso: En F12, Elementos: `<a href="unsafe:javascript:alert(1)">Ver</a>`. Tocar «Ver» no ejecuta nada.
paso: En la consola de `ng serve`: `WARNING: sanitizing unsafe URL value javascript:alert(1) (see https://angular.dev/best-practices/security#preventing-cross-site-scripting-xss)`.
```

### Tema 4: DomSanitizer y bypassSecurityTrust… · Intermedio · 15 min

#### Explicación

**DomSanitizer** es el servicio que limpia. Sus métodos **bypassSecurityTrust…** (`Html`, `Style`, `Script`, `Url`, `ResourceUrl`) marcan un valor como confiable para que Angular **no** lo limpie. Es apagar la protección a mano.

El peligro: si el valor trae código, se ejecuta. Úsalos solo con textos fijos que escribiste tú, nunca con algo que venga de un usuario o de un servidor que no controlas.

#### Ejemplos

```animacion
a31-bypass
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Un HTML fijo
paso: En `app.ts`: `private sanitizer = inject(DomSanitizer);` (con `DomSanitizer` desde `@angular/platform-browser`).
paso: Después: `confiado = this.sanitizer.bypassSecurityTrustHtml('<b>Oferta del día</b>');`.
paso: En `app.html`: `<p [innerHTML]="confiado"></p>`. Se ve «Oferta del día» en negrita.
```

```pasos
titulo: Ejemplo 2 · Ver el peligro
paso: Cambia el texto por `'<img src="x" onerror="alert(\'peligro\')">'`.
paso: Al abrir la página, el navegador muestra una ventana de alerta que dice «peligro»: el código se ejecutó.
paso: Ese mismo agujero, con un comentario de un usuario, le daría el control de la página a un atacante. Devuelve el texto a `'<b>Oferta del día</b>'`.
```

### Tema 5: Content Security Policy con ngCspNonce y CSP_NONCE · Avanzado · 20 min

#### Explicación

La **Content Security Policy** (CSP, política de seguridad de contenido) es una cabecera que envía el servidor junto con la página. Dice de dónde se aceptan scripts y estilos; lo demás, el navegador lo bloquea. Así, aunque un atacante logre meter un `<script>`, no corre.

Angular escribe los estilos de cada componente en etiquetas `<style>`. Con una CSP estricta, esas etiquetas necesitan un **nonce**: una clave al azar que el servidor genera en cada respuesta y pone en la cabecera y en la página. Angular la recibe con el atributo **ngCspNonce** o con el token **CSP_NONCE**.

#### Ejemplos

```animacion
a31-csp-nonce
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Lo que pasa sin la clave
paso: Un componente con estilos: `styles: 'h1 { color: #8a4b08; }'`.
paso: El servidor responde con la cabecera `Content-Security-Policy: default-src 'self'; style-src 'self' 'nonce-espiga123'; script-src 'self'`.
paso: El título sale negro y la consola dice: `Applying inline style violates the following Content Security Policy directive 'style-src 'self' 'nonce-espiga123''.` (el mensaje sigue y termina en `The action has been blocked.`).
```

```pasos
titulo: Ejemplo 2 · Darle la clave a Angular
paso: En `src/index.html`: `<app-root ngCspNonce="espiga123"></app-root>`. El título sale café.
paso: En F12, Elementos, la etiqueta queda `<style nonce="">`: el navegador esconde el valor a propósito, para que ningún script lo pueda leer.
paso: La otra forma, en `app.config.ts`: `{ provide: CSP_NONCE, useValue: 'espiga123' }` (con `CSP_NONCE` desde `@angular/core`). También funcionó.
paso: En un servidor real, `espiga123` lo cambia el servidor en cada respuesta. Una clave fija no protege.
```

### Tema 6: Trusted Types · Avanzado · 20 min

#### Explicación

**Trusted Types** (tipos de confianza) es una protección del navegador: con ella activa, el navegador rechaza cualquier HTML que no haya pasado por una **política** con nombre. Angular trae sus políticas listas (`angular`, `angular#bundler`, `angular#unsafe-bypass`) y las usa solas.

En Angular 22.3 no hay una función tipo `provideTrustedTypes()`: se activa desde el servidor, con una cabecera CSP. Lo comprobamos en el código de `@angular/core` y en el navegador.

#### Ejemplos

```animacion
a31-trusted-types
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Activarlo
paso: El servidor envía: `Content-Security-Policy: require-trusted-types-for 'script'; trusted-types angular angular#bundler`.
paso: `require-trusted-types-for 'script'` enciende la protección. `trusted-types …` dice qué políticas se permiten.
paso: La tienda funciona igual: rutas, carga de páginas y `[innerHTML]` (con su limpieza) pasan por la política `angular`. La guía oficial pide `angular#bundler` para la carga de páginas; en nuestra prueba con `ng build` cargaron incluso sin ella, pero déjala.
```

```pasos
titulo: Ejemplo 2 · Lo que deja de funcionar
paso: Código que escribe HTML a mano: `this.caja().nativeElement.innerHTML = '<b>Pan de bono</b>';`.
paso: Se bloquea con `ERROR TypeError: Failed to set the 'innerHTML' property on 'Element': This document requires 'TrustedHTML' assignment.`
paso: `bypassSecurityTrustHtml` también falla: `Creating a TrustedTypePolicy named 'angular#unsafe-bypass' violates the following Content Security policy directive: "trusted-types angular angular#bundler". The action has been blocked.`
paso: Si de verdad lo necesitas, agrega `angular#unsafe-bypass` a la cabecera. Con eso volvió a funcionar en la prueba (y volvió el peligro del tema 4).
```

### Tema 7: CSRF/XSRF con HttpClient · Avanzado · 15 min

#### Explicación

**CSRF** o **XSRF** (cross-site request forgery, falsificación de petición) es cuando otra página, abierta en tu navegador, envía un pedido a tu tienda usando tu sesión. La defensa: el servidor guarda una cookie con una clave y exige que cada pedido la repita en una cabecera. Otra página no puede leer tu cookie, así que no la puede repetir.

HttpClient lo hace solo: lee la cookie `XSRF-TOKEN` y la copia en la cabecera `X-XSRF-TOKEN`. **withXsrfConfiguration** cambia esos nombres si tu servidor usa otros.

#### Ejemplos

```animacion
a31-xsrf
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Configurarlo
paso: En `app.config.ts`: `provideHttpClient(withFetch(), withXsrfConfiguration({ cookieName: 'XSRF-TOKEN', headerName: 'X-XSRF-TOKEN' }))`.
paso: Esos dos nombres son los que trae por defecto: si tu servidor usa otros, cámbialos aquí.
paso: Para apagarlo existe `withNoXsrfProtection()`. Ponerlo junto con `withXsrfConfiguration` da un error, porque se contradicen.
```

```pasos
titulo: Ejemplo 2 · Cuándo va la cabecera
paso: Con la cookie `XSRF-TOKEN=abc123` en el navegador, un `this.http.post('/api/pedidos', …)` salió con `X-XSRF-TOKEN: abc123`.
paso: Un `this.http.get('/api/pedidos')` salió sin la cabecera: leer no cambia nada en el servidor.
paso: Un `post` a `https://api.ejemplo.co/pedidos` (otro dominio) salió sin la cabecera, para no regalar tu clave.
paso: El servidor es quien crea la cookie y revisa la cabecera. Si no lo hace, esta protección no sirve de nada.
```

### Tema 8: El error más común · Intermedio · 10 min

#### Explicación

Poner un `<iframe [src]="…">` con una dirección escrita en un signal. El `src` de un `<iframe>` (o de un `<script>`) es una **URL de recurso**: carga código entero dentro de tu página. Angular no la puede limpiar, así que la rechaza con el error **NG0904**.

#### Ejemplos

```animacion
a31-ng0904
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Provocar el error
paso: En `app.ts`: `mapa = signal('https://www.openstreetmap.org/export/embed.html');`.
paso: En `app.html`: `<iframe [src]="mapa()" title="Mapa de la panadería"></iframe>`.
paso: La consola dice: `ERROR RuntimeError: NG0904: unsafe value used in a resource URL context (see https://angular.dev/best-practices/security#preventing-cross-site-scripting-xss).`
```

```pasos
titulo: Ejemplo 2 · Una dirección fija y confiable
paso: En `app.ts`: `private sanitizer = inject(DomSanitizer);`.
paso: Cambia el signal por `mapa = this.sanitizer.bypassSecurityTrustResourceUrl('https://www.openstreetmap.org/export/embed.html');`.
paso: En `app.html`, `[src]="mapa"` (sin paréntesis: ya no es un signal). El `<iframe>` carga el mapa.
paso: El `title` del `<iframe>` es su nombre para el lector de pantalla (capítulo 30).
```
