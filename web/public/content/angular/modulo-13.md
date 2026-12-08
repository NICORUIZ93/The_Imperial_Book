# Módulo 13: Llevarla a producción

**Objetivo:** construir la aplicación para publicarla, entender por qué Angular protege de código malicioso, hacerla usable con teclado y configurar el servidor para que las rutas no den 404.

**Fuente:** documentación oficial de Angular 22. Probado con Angular CLI 22.3. La configuración de Nginx es la de esta misma academia.

En cada ejemplo, el último paso tiene el código completo: escríbelo en tu aplicación (carpeta `src/app`, capítulo 0) y guarda; tu página debe verse igual.

## Aprende construyendo

### Tema 1: Construir con ng build · Básico · 15 min

#### Explicación

Con `npm start` la aplicación corre en tu computador. Para que otros la usen se **construye** y se sube a un servidor.

#### Ejemplos

```animacion
ng-build
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Leer lo que dice ng build
paso: **Initial total** es lo que descarga quien abre la página. En el ejemplo de arriba, 204,81 kB, que viajan comprimidos como 56,59 kB.
paso: **Lazy chunk files** son las partes que se descargan después (capítulo 12).
paso: Si «Initial total» crece mucho de un cambio a otro, revisa qué entró: ahí está lo que hace lenta la primera carga.
```

```pasos
titulo: Ejemplo 2 · Por qué no se sube lo de npm start
paso: `ng build --configuration development` construye sin achicar el código. En una aplicación de prueba con los ejemplos de este curso, el código inicial pesa 1,49 MB.
paso: `ng build` (producción) deja esa misma aplicación en 277 kB: quita espacios, acorta nombres y elimina lo que no se usa.
paso: Al servidor siempre va lo de `ng build`.
```

#### Ejercicios

```practica
id: ng13-e1
tipo: escalon
nivel: 1
pregunta: ¿Qué comando construye la aplicación para publicarla?
texto: ng build
texto: npm run build
pista: Explicación.
paso: `npm start` es para trabajar; para publicar se construye.
paso: Respuesta: `ng build`.
```

```practica
id: ng13-e2
tipo: escalon
nivel: 2
pregunta: El proyecto se llama `tienda`. ¿En qué carpeta queda lo que se sube al servidor?
texto: dist/tienda/browser
texto: dist/tienda/browser/
pista: Explicación, paso 2.
paso: `ng build` escribe en `dist/<proyecto>`.
paso: Lo que se sube es la carpeta `browser`: `dist/tienda/browser`.
```

### Tema 2: Seguridad · Básico · 15 min

#### Explicación

Todo lo que viene de usuarios (comentarios, nombres) puede traer código escondido.

#### Ejemplos

```animacion
ng-seguridad
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Un nombre con etiquetas
paso: `nombre = signal('<i>Ana</i><script>alert(1)</script>');`.
paso: Con `{{ nombre() }}` se ve el texto tal cual, con los signos `<` y `>`: nada se ejecuta.
paso: Con `[innerHTML]="nombre()"` se ve «Ana» en cursiva y el `<script>` desaparece.
```

```pasos
titulo: Ejemplo 2 · Un enlace peligroso
paso: `enlace = signal('javascript:alert(1)');` y `<a [href]="enlace()">Ver</a>`.
paso: Angular cambia la dirección por `unsafe:javascript:alert(1)`: al tocar el enlace no se ejecuta nada.
paso: Las direcciones normales (`https://…`, `/productos`) pasan sin cambios.
```

#### Ejercicios

```practica
id: ng13-e3
tipo: escalon
nivel: 3
pregunta: Un usuario escribió `<script>…</script>` en su nombre y lo muestras con `{{ nombre() }}`. ¿Qué pasa?
opciones:
- El script se ejecuta
- [x] Se ve como texto; no se ejecuta
- Angular borra todo el nombre
pista: Mira el ejemplo de este tema.
paso: `{{ }}` siempre muestra texto.
paso: Las etiquetas se ven escritas, no se ejecutan.
```

### Tema 3: El error más común al publicar · Básico · 15 min

#### Explicación

Recargar una ruta y que el servidor responda 404.

**Accesibilidad.** Que se pueda usar con teclado y con lector de pantalla.

#### Ejemplos

```animacion
ng-spa-404
```

```pasos
titulo: Tres cambios que hacen la diferencia
paso: **Botones de verdad.** `<button (click)="comprar()">` y no `<div (click)="comprar()">`: el `div` no se alcanza con la tecla Tab ni se activa con Enter.
paso: **Imágenes con texto.** `<img src="pan.jpg" alt="Pan de bono recién horneado" />`: el lector de pantalla lee el `alt`.
paso: **Campos con etiqueta.** `<label>Correo <input [formField]="registro.correo" /></label>`: así se sabe qué pide cada campo.
paso: **Probarlo:** desconecta el mouse y recorre la página solo con Tab y Enter.
```

```pasos
titulo: Publicar la carpeta browser
paso: **Construir:** `ng build`. Queda en `dist/mi-primera-app/browser`.
paso: **Copiar** el contenido de `browser` a la carpeta del servidor (en Nginx, por ejemplo `/usr/share/nginx/html`).
paso: **Configurar el respaldo a `index.html`** con `try_files $uri $uri/ /index.html;`, como en el ejemplo de este tema.
paso: **Probar** abriendo una ruta interna, recargando y compartiendo el enlace: debe abrir siempre.
```

#### Ejercicios

```practica
id: ng13-e4
tipo: escalon
nivel: 4
pregunta: Escribe la línea de Nginx que entrega `index.html` cuando no existe el archivo pedido.
texto: try_files $uri $uri/ /index.html;
texto: try_files $uri $uri/ /index.html
pista: Mira el ejemplo de este tema.
paso: `try_files` prueba el archivo, la carpeta y al final `index.html`.
paso: Respuesta: `try_files $uri $uri/ /index.html;`.
```

```practica
id: ng13-e5
tipo: escalon
nivel: 5
pregunta: La aplicación publicada abre bien desde el inicio, pero al recargar en `/carrito` sale `404 Not Found`. ¿Qué falta?
opciones:
- Volver a ejecutar `ng build`
- [x] El respaldo a `index.html` en el servidor
- Una ruta `'**'` en Angular
pista: Mira el ejemplo de este tema.
paso: El 404 lo da el servidor, antes de que Angular cargue.
paso: Se arregla en el servidor con el respaldo a `index.html`; la ruta `'**'` de Angular no alcanza a ejecutarse.
```
