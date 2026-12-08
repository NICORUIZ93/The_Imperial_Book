# Módulo 25: Despliegue y CI/CD

**Objetivo:** construir la aplicación para producción y leer lo que dice `ng build`, poner límites de peso, usar entornos, publicarla en Nginx sin el 404 al recargar, automatizar pruebas y construcción con GitHub Actions y actualizar Angular con `ng update`.

**Fuente:** documentación oficial de Angular 22 (angular.dev). Probado el 8 de diciembre de 2026 con Angular 22.3: `ng build` con una ruta perezosa, budgets con su aviso y su error, `ng g environments`, el 404 al recargar, `ng test` y `npm run build`, y el YAML del workflow con el lector de Python. El workflow no se ejecutó: corre en los servidores de GitHub. Nginx no está instalado en el laboratorio; su configuración es la de esta misma academia.

En cada ejemplo, el último paso tiene el código completo: escríbelo en tu aplicación (carpeta `src/app`, capítulo 0) y guarda; tu página debe verse igual.

## Aprende construyendo

### Tema 1: ng build y la carpeta dist/<app>/browser · Básico · 15 min

#### Explicación

**Construir** (build) es convertir tu proyecto en archivos que cualquier servidor web puede entregar. `ng build` lo hace en modo **producción** (production): achica el código, quita lo que no se usa y le pone a cada archivo un **hash**, un código en el nombre que cambia cuando cambia el contenido. El resultado queda en `dist/<nombre-del-proyecto>/browser`.

#### Ejemplos

```animacion
a25-ng-build
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Encontrar lo que se sube
paso: En la terminal, dentro del proyecto: `ng build`.
paso: Abre la carpeta `dist/mi-primera-app/browser` en VS Code.
paso: Ahí está `index.html`, los `.js`, el `.css` y lo que tenías en `public/` (como `favicon.ico`). Esa carpeta es lo único que va al servidor.
```

```pasos
titulo: Ejemplo 2 · Producción contra desarrollo
paso: `ng build --configuration development` construye sin achicar: el código inicial de la panadería pesó 1,37 MB.
paso: `ng build` (producción) dejó la misma aplicación en 207,83 kB.
paso: Al servidor siempre va lo de `ng build` sin opciones.
```

### Tema 2: Initial chunk files y Lazy chunk files · Básico · 15 min

#### Explicación

Un **chunk** es un trozo del JavaScript de tu aplicación. `ng build` los muestra en dos grupos: **Initial chunk files**, lo que el navegador descarga al abrir la página, y **Lazy chunk files**, lo que se descarga después, cuando hace falta (una ruta con `loadComponent` o un `@defer`). La columna **Estimated transfer size** es lo que viaja comprimido por la red.

#### Ejemplos

```animacion
a25-initial-lazy
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Leer la fila Initial total
paso: Busca la línea `Initial total | 207.83 kB | 58.17 kB`.
paso: 207,83 kB es el tamaño real de los archivos; 58,17 kB es lo que viaja comprimido.
paso: Ese segundo número es el que siente quien abre tu tienda desde el celular.
```

```pasos
titulo: Ejemplo 2 · Encontrar tu página entre los perezosos
paso: En «Lazy chunk files», la columna `Names` dice `pedido`: el nombre del archivo `pedido.ts`.
paso: Abre la página en el navegador, presiona F12 y entra a la pestaña «Red» (Network).
paso: Toca el enlace «Pedido»: en ese momento aparece la descarga de `chunk-Z4ZZU2LI.js`, ni antes ni después.
```

### Tema 3: Budgets · Básico · 15 min

#### Explicación

Un **budget** (presupuesto) es un límite de peso que tú pones en `angular.json`. Tiene dos niveles: `maximumWarning`, que solo avisa, y `maximumError`, que hace fallar la construcción. El proyecto nuevo trae dos: el código inicial (avisa en 500 kB, falla en 1 MB) y los estilos de cada componente (avisa en 4 kB, falla en 8 kB). Sirven para notar a tiempo que la aplicación engorda.

#### Ejemplos

```animacion
a25-budgets
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Encontrar los budgets
paso: Abre `angular.json` y busca `"budgets"`.
paso: Están dentro de `"configurations"` → `"production"`: solo se revisan con `ng build`, no con `ng serve`.
paso: `"type": "initial"` mide el código inicial; `"type": "anyComponentStyle"` mide los estilos de cada componente por separado.
```

```pasos
titulo: Ejemplo 2 · Un límite a la medida de tu tienda
paso: Corre `ng build` y anota el «Initial total» de hoy: 207,83 kB.
paso: Pon `"maximumWarning": "300kB"` en el budget `initial`.
paso: Así, si algún día alguien agrega una librería pesada, `ng build` mostrará un `▲ [WARNING]` y te enterarás.
```

### Tema 4: Entornos: ng g environments y fileReplacements · Básico · 20 min

#### Explicación

Un **entorno** (environment) es un archivo con valores que cambian entre tu computador y producción, como la dirección del servidor de datos. `ng g environments` crea `environment.ts` (producción) y `environment.development.ts`, y agrega en `angular.json` un **fileReplacements**: una orden para que, en la configuración `development`, Angular use el segundo archivo en lugar del primero. Tu código siempre importa `environment.ts`.

#### Ejemplos

```animacion
a25-environments
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Comprobar que se reemplaza
paso: Con los dos archivos llenos como en la animación, corre `ng serve` y abre la página.
paso: Dice «Servidor: http://localhost:3000», porque `ng serve` usa `development` por defecto.
paso: Ahora `ng build` y sirve la carpeta `browser`: dice «Servidor: https://api.laespiga.co».
```

```pasos
titulo: Ejemplo 2 · Lo que nunca va en un entorno
paso: Los archivos de entorno terminan dentro del JavaScript que descarga cualquier persona.
paso: Por eso ahí van direcciones y opciones, nunca contraseñas ni claves secretas.
paso: Las claves secretas se quedan en el servidor de datos, que es el que las usa.
```

### Tema 5: Servir con Nginx: try_files y el respaldo a index.html · Básico · 15 min

#### Explicación

**Nginx** es un programa servidor web muy usado para entregar archivos. Tu aplicación tiene un solo `index.html`; `/pedido` no es un archivo, es una ruta que arma Angular. Si alguien recarga en `/pedido`, Nginx busca ese archivo, no lo encuentra y responde **404**. La regla `try_files $uri $uri/ /index.html;` le dice: si no existe el archivo, entrega `index.html`, y Angular muestra la ruta correcta.

#### Ejemplos

```animacion
ng-spa-404
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Ver el 404 en tu computador
paso: Construye con `ng build` y sirve la carpeta `browser` con un servidor simple, sin respaldo.
paso: Toca «Pedido»: se ve «Tu pedido», porque Angular cambió la página sin pedir nada al servidor.
paso: Recarga con F5: el servidor responde `404 - Nothing matches the given URI.`
```

```pasos
titulo: Ejemplo 2 · La configuración completa
paso: Copia el contenido de `dist/mi-primera-app/browser` a `/usr/share/nginx/html` en el servidor.
paso: En la configuración de Nginx, dentro de `location / { … }`, escribe `try_files $uri $uri/ /index.html;`.
paso: Recarga Nginx y prueba otra vez recargando en `/pedido`: ahora abre «Tu pedido».
```

### Tema 6: GitHub Actions: un pipeline de CI · Básico · 20 min

#### Explicación

**CI** (integración continua) es que una máquina pruebe y construya tu proyecto cada vez que subes cambios. **GitHub Actions** lo hace con un **workflow**: un archivo YAML en `.github/workflows/` con **jobs** (trabajos) y **steps** (pasos). Si una prueba falla, el cambio sale en rojo y te enteras antes de publicar. **CD** (despliegue continuo) es el paso siguiente: publicar solo lo que salió en verde.

#### Ejemplos

```animacion
a25-github-actions
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Probar en tu computador lo que hará GitHub
paso: Corre `npm test -- --watch=false`: debe decir `Tests 1 passed`.
paso: Corre `npm run build`: debe decir `Application bundle generation complete.`
paso: Si los dos pasan aquí, pasarán en GitHub, porque el workflow corre los mismos comandos.
```

```pasos
titulo: Ejemplo 2 · Guardar la carpeta construida
paso: Al final de `steps`, agrega `- name: Guardar la carpeta browser` y debajo `uses: actions/upload-artifact@v4`.
paso: Debajo, `with:` con `name: tienda` y `path: dist/mi-primera-app/browser`.
paso: `npm ci` necesita el archivo `package-lock.json` en el repositorio: súbelo siempre a git.
paso: Al terminar el workflow, en la pestaña «Actions» de GitHub aparece el archivo «tienda» para descargar.
```

### Tema 7: Actualizar con ng update · Básico · 15 min

#### Explicación

Angular saca una versión mayor cada seis meses. `ng update` cambia las versiones en `package.json`, instala y corre **migraciones**: cambios automáticos a tu código para que siga funcionando igual. Al pasar de Angular 21 a 22, la migración agregó `ChangeDetectionStrategy.Eager` a cada componente para conservar la forma vieja de actualizar la pantalla.

#### Ejemplos

```animacion
ng-update
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Preguntar antes de actualizar
paso: `ng update`, sin nada más, solo revisa y muestra qué paquetes tienen versión nueva y con qué comando se actualizan.
paso: Antes de actualizar, `git add -A` y `git commit`: si `ng update` encuentra cambios sin guardar, se detiene con `Error: Repository is not clean.`
paso: Después de actualizar, deja que el workflow del tema 6 corra las pruebas y la construcción.
```

### Tema 8: El error más común: bundle initial exceeded maximum budget · Básico · 10 min

#### Explicación

El error aparece cuando el código inicial supera el `maximumError` del budget. La construcción falla, la carpeta `browser` queda vacía y, en GitHub Actions, el paso «Construir» sale en rojo. No es un fallo de Angular: es tu propio límite avisándote que la aplicación creció demasiado.

#### Ejemplos

```animacion
a25-budget-error
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Leer el mensaje
paso: `Budget 205.00 kB was not met by 2.83 kB with a total of 207.83 kB.`
paso: Quiere decir: el límite era 205 kB, la aplicación pesa 207,83 kB y se pasó por 2,83 kB.
paso: Revisa «Initial chunk files» para ver qué archivo creció y mándalo a una ruta perezosa o a un `@defer`.
```
