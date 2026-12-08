# Módulo 13: Llevarla a producción

**Objetivo:** construir la aplicación para publicarla, entender por qué Angular protege de código malicioso, hacerla usable con teclado y configurar el servidor para que las rutas no den 404.

**Fuente:** documentación oficial de Angular 22 ([Desplegar](https://angular.dev/tools/cli/deployment), [Seguridad](https://angular.dev/best-practices/security), [Accesibilidad](https://angular.dev/best-practices/a11y)). Probado con Angular CLI 22.3. La configuración de Nginx es la de esta misma academia.

## Aprende construyendo

### Tema 1: Antes necesitas · Intermedio · 5 min

Los capítulos [7](/curso/angular/7) (rutas) y [12](/curso/angular/12) (`ng build` y sus trozos).

```practica
id: ng13-pre1
tipo: gancho
nivel: 1
pregunta: ¿Qué hace `<router-outlet />`?
opciones:
- Crea una ruta nueva
- [x] Es el hueco donde Angular pone el componente de la dirección actual
- Recarga la página
pista: Capítulo 7.
paso: Las rutas dicen qué componente va con cada dirección.
paso: `<router-outlet />` es el lugar donde se muestra.
```

### Tema 2: Explicación · Intermedio · 10 min

```video
id: pendiente
```

Con `npm start` la aplicación corre en tu computador. Para que otros la usen se **construye** y se sube a un servidor ([Desplegar](https://angular.dev/tools/cli/deployment)).

```animacion
ng-build
```

### Tema 3: Subir de nivel · Avanzado · 35 min

**Nivel 1 · Seguridad.** Todo lo que viene de usuarios (comentarios, nombres) puede traer código escondido ([Seguridad](https://angular.dev/best-practices/security)).

```animacion
ng-seguridad
```

**Nivel 2 · El error más común al publicar.** Recargar una ruta y que el servidor responda 404.

```animacion
ng-spa-404
```

**Nivel 3 · Accesibilidad.** Que se pueda usar con teclado y con lector de pantalla ([Accesibilidad](https://angular.dev/best-practices/a11y)).

```pasos
titulo: Tres cambios que hacen la diferencia
paso: **Botones de verdad.** `<button (click)="comprar()">` y no `<div (click)="comprar()">`: el `div` no se alcanza con la tecla Tab ni se activa con Enter.
paso: **Imágenes con texto.** `<img src="pan.jpg" alt="Pan de bono recién horneado" />`: el lector de pantalla lee el `alt`.
paso: **Campos con etiqueta.** `<label>Correo <input [formField]="registro.correo" /></label>`: así se sabe qué pide cada campo.
paso: **Probarlo:** desconecta el mouse y recorre la página solo con Tab y Enter.
```

**Nivel 4 · Subirla a un servidor.**

```pasos
titulo: Publicar la carpeta browser
paso: **Construir:** `ng build`. Queda en `dist/mi-primera-app/browser`.
paso: **Copiar** el contenido de `browser` a la carpeta del servidor (en Nginx, por ejemplo `/usr/share/nginx/html`).
paso: **Configurar el respaldo a `index.html`** con `try_files $uri $uri/ /index.html;`, como en el nivel 2.
paso: **Probar** abriendo una ruta interna, recargando y compartiendo el enlace: debe abrir siempre.
```

### Tema 4: Tu práctica · Avanzado · 20 min

Escribe el código tal cual; no importan los espacios ni las mayúsculas.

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

```practica
id: ng13-e3
tipo: escalon
nivel: 3
pregunta: Un usuario escribió `<script>…</script>` en su nombre y lo muestras con `{{ nombre() }}`. ¿Qué pasa?
opciones:
- El script se ejecuta
- [x] Se ve como texto; no se ejecuta
- Angular borra todo el nombre
pista: Nivel 1, paso 2.
paso: `{{ }}` siempre muestra texto.
paso: Las etiquetas se ven escritas, no se ejecutan.
```

```practica
id: ng13-e4
tipo: escalon
nivel: 4
pregunta: Escribe la línea de Nginx que entrega `index.html` cuando no existe el archivo pedido.
texto: try_files $uri $uri/ /index.html;
texto: try_files $uri $uri/ /index.html
pista: Nivel 2, último paso.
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
pista: Nivel 2.
paso: El 404 lo da el servidor, antes de que Angular cargue.
paso: Se arregla en el servidor con el respaldo a `index.html`; la ruta `'**'` de Angular no alcanza a ejecutarse.
```

### Tema 5: ¿Qué método es? · Avanzado · 5 min

```practica
id: ng13-mix1
tipo: mezcla
nivel: 2
pregunta: Debes mostrar la descripción de un producto que trae negritas (`<b>`). ¿Qué usas?
opciones:
- `{{ descripcion() }}`
- [x] `[innerHTML]="descripcion()"`
- Desactivar la seguridad
pista: Nivel 1.
paso: Con `{{ }}` las etiquetas se verían escritas.
paso: `[innerHTML]` muestra el HTML y quita lo peligroso.
```

```practica
id: ng13-mix2
tipo: mezcla
nivel: 3
pregunta: Algo se puede tocar con el mouse pero no con el teclado. ¿Qué revisas?
opciones:
- [x] Que sea un `<button>` y no un `<div>` con `(click)`
- Que tenga `alt`
- Que la ruta exista
pista: Nivel 3.
paso: Un `div` no recibe el foco con Tab.
paso: Un `<button>` sí, y se activa con Enter.
```

```practica
id: ng13-mix3
tipo: mezcla
nivel: 3
pregunta: La página tarda en abrir en el celular. ¿Qué miras primero en `ng build`?
opciones:
- `Raw size`
- [x] `Estimated transfer size` del `Initial total`
- La carpeta `public`
pista: Explicación, paso 3.
paso: Lo que viaja por la red es el tamaño comprimido.
paso: Ese es `Estimated transfer size`; si es grande, usa lo del capítulo 12.
```

### Tema 6: De la documentación · Avanzado · 10 min

En la documentación oficial (en inglés) vas a reconocer:

- [Desplegar](https://angular.dev/tools/cli/deployment): `ng build` deja los archivos en `dist/my-app/`, y hay que configurar el servidor para que use `index.html` como respaldo (el nivel 2).
- [Seguridad](https://angular.dev/best-practices/security): cómo Angular limpia el HTML para evitar XSS (el nivel 1).
- [Accesibilidad](https://angular.dev/best-practices/a11y): buenas prácticas como las del nivel 3.
