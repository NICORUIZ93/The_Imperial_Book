# Rehacer los ejemplos para que sean claros (FaroLab)

Nicolás dice que los ejemplos **no son claros**. El problema: en los bloques «Más ejemplos, de a un escalón» el código va en pedacitos dentro de cada paso, y nunca se ve el código completo ni lo que produce. Además, algunas animaciones de código vivo tienen pasos donde la página está vacía («En este paso todavía no hay nada que ver en la página»), o el texto no dice qué cambió.

Trabajas en paralelo con otros agentes. **No toques el repositorio** `/home/claude/wt` (solo léelo). Tu entrega va a `/tmp/stage/out2/` con los mismos nombres de archivo del repo.

Lee también `/tmp/stage/INSTRUCCIONES.md` (formato del capítulo, laboratorio, verificación obligatoria, Playwright, `quality-rules`): todo sigue valiendo, salvo lo que cambia aquí.

## El modelo: así debe quedar cada ejemplo

Mira el capítulo 10, tema 1 de Angular, ya rehecho: `/home/claude/wt/web/public/content/angular/modulo-10.md` (busca «Ejemplo 1 · Un signal que guarda una lista»). Cada ejemplo escrito es:

````
**Ejemplo 1 · <qué se hace, en pocas palabras>**

<una frase: qué vamos a construir>.

`src/app/app.ts`

```ts
<el archivo COMPLETO, listo para copiar y pegar, que compila tal cual>
```

`src/app/app.html`

```html
<el archivo completo>
```

```resultado
<el HTML de lo que se ve en la página con ese código: <p>, <ul>, <div class="...">, <button>…>
```

<una o dos frases: por qué funciona o qué mirar. Nada más.>
````

- Para programas de terminal (JavaScript, TypeScript, Java, Gradle, comandos de `ng`), en vez de `resultado` va un bloque `salida`, con el comando en la primera línea empezando por `$ ` y debajo la salida REAL copiada:

````
```salida
$ node ejemplo.js
[ 4200, 3000 ]
```
````

- La línea con la ruta (`` `src/app/app.ts` ``) sola, justo antes del código, se vuelve el título del bloque. Usa la ruta real dentro del proyecto (`src/app/...` en Angular; `src/main/java/...` o el archivo suelto `Pedido.java` en Java).
- **Código completo**: todos los archivos que hacen falta para que funcione, sin «…» ni pedazos. Si un archivo es idéntico al del ejemplo anterior, no lo repitas: di «`src/app/app.html` queda igual que en el ejemplo 1».
- **Resultado real**: lo que de verdad se vio al ejecutarlo (Playwright para la página, la terminal para la salida). En `resultado`, los botones y campos se escriben como `<button>` e `<input value="...">`: la página los dibuja como dibujos (no son clicables). Usa `<h1>` si la página lo tiene.
- De 1 a 3 ejemplos por tema, subiendo de a un escalón: el primero es el más simple posible y cada uno agrega UNA cosa. Si el tema es un error, un ejemplo muestra el código con el error y la `salida` real del error, y el siguiente el arreglo con su resultado.
- **Ya no se usan bloques `pasos`** en «Ejemplos» (el validador los rechaza ahora). Si un ejemplo es un procedimiento sin código (instalar algo), usa una lista numerada normal de Markdown (`1.`, `2.`…) y, si hay comandos, un bloque `salida` con lo que se ve en la terminal.
- Deja la línea «Más ejemplos, de a un escalón:» antes del primer ejemplo escrito.

## Las animaciones de código vivo

Revisa cada animación que usa tu capítulo (los archivos están en `/home/claude/wt/web/src/app/animations/codigo-vivo/`; el nombre de cada animación lleva al archivo por `animations.ts`). Corrige:

1. **Ningún paso sin resultado**: si un paso no tiene `preview` ni `output` ni `previewError`, agrégale el que corresponda (la página como se ve con el código de ese paso). Excepción: los pasos de instalar en la terminal antes de que exista la aplicación.
2. **El primer paso ya funciona**: muestra un código mínimo completo y su resultado; los siguientes cambian una sola cosa.
3. **El `caption` dice exactamente qué cambió y qué mirar**: «Línea 10: cantidad pasa de signal(1) a signal(5); la página ahora dice 5.» Corto, concreto, sin teoría.
4. Las líneas resaltadas (`highlight`) son las que cambiaron (si no lo das, se calculan solas).
5. Mismo dominio (Panadería La Espiga en Angular; Reparto en Clean Code) y nombres que no cambian de una animación a otra dentro del capítulo.

Si cambias una animación, copia su archivo completo a `/tmp/stage/out2/codigo-vivo/<mismo-nombre>.ts` y edítalo ahí. Si el archivo tiene animaciones de otros capítulos que no son tuyos, no las toques. Comprueba que compila con el tsc de INSTRUCCIONES.md y que la vista se ve bien.

## Verificación

Todo ejemplo nuevo se compila y se ejecuta en tu laboratorio (Angular 22.3 en `/tmp/stage/lab-...`; Java 25/Gradle como hicieron los agentes de Clean Code en `/tmp/stage/cc-lab-1` y `/tmp/stage/cc-lab-2`, que puedes reutilizar copiándolos). El `resultado` y la `salida` se copian de lo que se vio. Revisa cada capítulo con `quality-rules` (debe dar `[]`).

## Entrega

- `/tmp/stage/out2/<curso>/modulo-N.md` (curso = `angular` o `clean-code`), con TODOS los temas del capítulo revisados (explicaciones también: si una no es clara, mejórala, sin pasar de 90 palabras por párrafo).
- `/tmp/stage/out2/codigo-vivo/*.ts` solo los archivos de animación que cambiaste.
- Reporte final breve: capítulos, cuántos ejemplos rehechos, animaciones corregidas, qué no se pudo probar.

## Qué archivos de animación puedes editar (para no pisarte con otros agentes)

Solo los de tus capítulos: `angular-aNN.ts` (Angular 4–34), `clean-code-NN.ts` (Clean Code) y, para Angular 0–3, `angular-js.ts`, `angular-ts.ts`, `angular-fundamentos.ts` y `angular-ejemplos.ts` (`ng-instalar`). Si tu capítulo usa una animación vieja de otro archivo (`angular-cap1.ts`, `angular-cap5.ts`…, nombres `ng-*`) y hay que corregirla, **no edites ese archivo**: crea una copia corregida con un nombre nuevo `aNN-...` (o `ccNN-...`) dentro de TU archivo, cambia el md para usarla y anótala en `/tmp/stage/out2/nuevas-<tu primer capítulo>.json` como `[["a10-nombre", "Angular: título", "A10_CONSTANTE"], ...]`.

## Nota (segunda ronda)

La primera ronda se detuvo a medias. Lo entregado ya está integrado en el repositorio: parte siempre de los archivos ACTUALES del repo (`/home/claude/wt/web/...`), no de `/tmp/stage/out2-integrado`. Esta máquina ahora tiene unos 11 GB libres; aun así borra `dist/`, `.angular/` y `build/` de tus laboratorios al terminar.
