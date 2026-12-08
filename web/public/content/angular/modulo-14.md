# Módulo 14: Actualizar a una versión nueva

**Objetivo:** saber qué versión de Angular usa un proyecto, actualizarlo a la siguiente con `ng update` y entender qué cambia en tu código.

**Fuente:** documentación oficial de Angular 22 (`ng update`). Probado el 8 de diciembre de 2026: un proyecto creado con Angular CLI 21.2 se actualizó a Angular 22.3.2; la salida de los comandos que ves aquí es la real.

En cada ejemplo, el último paso tiene lo que debes escribir en la terminal de VS Code (capítulo 0), dentro de la carpeta de tu proyecto.

## Aprende construyendo

### Tema 1: Qué versión tienes · Básico · 15 min

#### Explicación

Angular saca una versión mayor cada seis meses (21, 22, 23…). Un proyecto se queda en la versión con la que se creó hasta que alguien lo actualiza. Antes de actualizar hay que saber en cuál está.

#### Ejemplos

```animacion
ng-version
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Leer la versión en package.json
paso: Abre `package.json`, en la raíz del proyecto.
paso: Busca `"@angular/core": "^21.2.0"`. El `^` quiere decir «esta versión o una más nueva, sin pasar a la 22».
paso: Por eso `npm install` puede instalar la 21.2.27, pero nunca la 22: el salto a otra versión mayor se hace a propósito, con `ng update`.
```

```pasos
titulo: Ejemplo 2 · La versión de Node que pide Angular 22
paso: En la terminal: `node -v`.
paso: Angular 22 pide Node 22.22.3 o más nuevo dentro de la 22, o 24.15 o más nuevo dentro de la 24 (está en su `package.json`, en `engines`).
paso: Si tu Node es más viejo, instala la versión LTS de nodejs.org antes de actualizar Angular, como en el capítulo 0.
```

#### Ejercicios

```practica
id: ng14-e1
tipo: escalon
nivel: 1
pregunta: ¿Qué comando muestra la versión de Angular de un proyecto?
texto: ng version
texto: ng v
pista: Mira el primer paso del ejemplo animado.
paso: Se escribe en la terminal, dentro de la carpeta del proyecto.
paso: Respuesta: `ng version`.
```

```practica
id: ng14-e2
tipo: escalon
nivel: 1
pregunta: `ng version` dice `Angular : 21.2.27`. ¿Cuál es la versión mayor?
respuesta: 21
pista: Es el primer número.
paso: Los números son mayor . menor . arreglo.
paso: La mayor es 21.
```

### Tema 2: Actualizar con ng update · Básico · 20 min

#### Explicación

`ng update` hace dos cosas: cambia las versiones en `package.json` e instala, y después corre **migraciones**, que son cambios automáticos a tu código para que siga funcionando igual. Por eso no se actualiza editando `package.json` a mano: te saltarías las migraciones.

#### Ejemplos

```animacion
ng-update
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Revisar qué cambió
paso: Después de `ng update`, en la terminal: `git status`.
paso: En la actualización de prueba cambiaron 4 archivos: `package.json`, `package-lock.json`, `src/app/app.ts` y `tsconfig.app.json`.
paso: `git diff src/app/app.ts` muestra la línea que agregó la migración. Lee cada cambio antes de guardarlo en git.
```

```pasos
titulo: Ejemplo 2 · Si estás varias versiones atrás
paso: Cada versión trae las migraciones para venir desde la anterior, no desde más atrás. Por eso se actualiza de a una versión mayor.
paso: De la 20 a la 22: primero `ng update @angular/core@21 @angular/cli@21`, revisas y guardas en git.
paso: Después `ng update @angular/core@22 @angular/cli@22`. Al terminar, `ng update` solo dice: «everything seems to be in order».
```

#### Ejercicios

```practica
id: ng14-e3
tipo: escalon
nivel: 2
pregunta: Escribe el comando que actualiza Angular y su CLI a la versión más nueva.
texto: ng update @angular/core @angular/cli
texto: ng update @angular/cli @angular/core
pista: Se actualizan juntos el núcleo y la CLI.
paso: El núcleo es `@angular/core`; la CLI, `@angular/cli`.
paso: Respuesta: `ng update @angular/core @angular/cli`.
```

```practica
id: ng14-e4
tipo: escalon
nivel: 3
pregunta: ¿Qué es una migración en `ng update`?
opciones:
- Copiar el proyecto a otra carpeta
- [x] Un cambio automático a tu código para que siga funcionando en la versión nueva
- Borrar los paquetes viejos de `node_modules`
pista: Mira el tercer paso del ejemplo animado.
paso: Después de instalar, `ng update` corre las migraciones de cada paquete.
paso: En la prueba, una de ellas agregó `changeDetection: ChangeDetectionStrategy.Eager` a `app.ts`.
```

```practica
id: ng14-e5
tipo: escalon
nivel: 4
pregunta: Tu proyecto está en Angular 20 y quieres llegar a la 22. ¿Qué haces?
opciones:
- Cambio `^20` por `^22` en `package.json` y corro `npm install`
- [x] Actualizo a la 21 con `ng update`, reviso y guardo, y después a la 22
- Creo un proyecto nuevo y copio todo
pista: Ejemplo 2 de este tema.
paso: Editar `package.json` a mano se salta las migraciones.
paso: Se va de a una versión mayor: 20 → 21 → 22.
```

### Tema 3: El error más común · Básico · 10 min

#### Explicación

Correr `ng update` con cambios sin guardar en git.

#### Ejemplos

```animacion
ng-update-sucio
```

```pasos
titulo: Una actualización sin sustos
paso: **Antes:** `git add -A` y `git commit`. Si algo sale mal, `git checkout .` y después `npm install` dejan todo como estaba.
paso: **Durante:** lee la lista de migraciones. Las que dicen «1 file modified» cambiaron tu código.
paso: **Después:** `ng build` y `ng test`. Si los dos pasan, guarda en git con un mensaje como «Angular 22».
```

#### Ejercicios

```practica
id: ng14-e6
tipo: escalon
nivel: 4
pregunta: `ng update` responde `Error: Repository is not clean.` ¿Qué haces?
opciones:
- Borro la carpeta `.git`
- [x] Guardo mis cambios en git (`git add -A` y `git commit`) y vuelvo a correr `ng update`
- Agrego `--force` al comando
pista: Mira el ejemplo animado.
paso: El error dice que hay cambios sin guardar en git.
paso: Se guardan con un commit y después `ng update` sí corre.
```

```practica
id: ng14-e7
tipo: escalon
nivel: 5
pregunta: Terminó `ng update`. ¿Qué dos comandos corres para comprobar que la aplicación sigue bien?
opciones:
- `ng new` y `npm start`
- [x] `ng build` y `ng test`
- `git status` y `git log`
pista: Último paso de «Una actualización sin sustos».
paso: `ng build` comprueba que compila; `ng test` que las pruebas siguen pasando.
paso: Si los dos pasan, se guarda en git.
```
