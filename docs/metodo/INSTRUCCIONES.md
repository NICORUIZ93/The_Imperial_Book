# Instrucciones para escribir capítulos del curso de Angular (FaroLab)

Lee todo antes de empezar. Trabajas en paralelo con otros agentes: **no toques el repositorio** `/home/claude/wt` (solo léelo). Tu entrega va a `/tmp/stage/out/`.

## El curso

FaroLab es una academia en español, para personas que empiezan de cero, que funciona sin internet (todo dentro de la página). El curso de Angular sigue un **temario obligatorio** de 35 capítulos (está en `/home/claude/wt/docs/PLAN_DE_TRABAJO.md`, sección «Fase 2»). Los capítulos 0–3 ya están hechos y son el modelo a seguir:

- `/home/claude/wt/web/public/content/angular/modulo-1.md` (JavaScript) y `modulo-3.md` (CLI y estructura): formato y tono.
- `/home/claude/wt/web/src/app/animations/codigo-vivo/angular-js.ts`, `angular-fundamentos.ts`, `angular-cap5.ts`, `angular-cap8.ts`: animaciones de «código vivo».
- Contenido anterior **ya probado** que puedes reutilizar (revísalo, corrige lo que esté mal y renómbralo): `public/content/angular/modulo-4.md` … `modulo-20.md` y `src/app/animations/codigo-vivo/angular-cap1.ts` … `angular-cap14.ts`, `angular-ejemplos.ts`. Las animaciones que ya existen se pueden usar por su nombre (lista en `src/app/animations/animation-names.ts`) si siguen siendo correctas.

## Formato exacto de un capítulo (`modulo-N.md`)

```
# Módulo N: <Nombre oficial del capítulo, igual al del temario>

**Objetivo:** <una o dos frases: qué sabrás hacer>.

**Fuente:** documentación oficial de Angular 22 (angular.dev). Probado el 8 de diciembre de 2026 con Angular 22.3: <qué se probó>.

En cada ejemplo, el último paso tiene el código completo: escríbelo en tu aplicación (carpeta `src/app`, capítulo 0) y guarda; tu página debe verse igual.

## Aprende construyendo

### Tema 1: <Nombre oficial del tema> · Básico · 15 min

#### Explicación

<2 a 4 frases. Define cada término técnico la primera vez en **negrita**, con su nombre oficial (en inglés entre paréntesis si así se llama en Angular) y en palabras sencillas: qué es, para qué sirve. Máximo 90 palabras por párrafo.>

#### Ejemplos

```animacion
<nombre-de-la-animacion>
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · <qué se hace>
paso: <una sola acción por paso, con el código entre comillas invertidas>.
paso: ...
paso: <qué se ve como resultado>.
```
```

Reglas:
- **Sin ejercicios, preguntas ni retos.** Cada tema tiene solo `#### Explicación` y `#### Ejemplos` (en ese orden). Nada de `practica`.
- Nombres de tema **oficiales** de Angular (p. ej. «Property binding», «linkedSignal()», «Guards funcionales: CanActivateFn»), no nombres inventados.
- Los ejemplos suben **de a un escalón**: el primero ridículamente fácil, cada uno agrega una sola cosa. 1 animación + 1 o 2 bloques `pasos` por tema.
- Cada tema cubre un concepto; si el temario lista 6 conceptos, son al menos 6 temas. Un capítulo típico tiene de 4 a 8 temas. El último tema suele ser «El error más común» con el error real.
- Sin relleno, sin tablas, sin historias. Sin enlaces externos (si hace falta uno, solo en una línea que empiece con `**Para ir más allá:**`).
- Cada paso de `pasos` tiene una sola acción (el validador rechaza «sumar y restar» en un paso).
- Si en un `paso:` el código tiene comillas invertidas adentro (template literals), usa doble comilla invertida: `` `Hola ${nombre}` ``.
- Nada copiado textual de la documentación: explícalo con tus palabras. Los mensajes de error y salidas de comandos sí se copian exactos.
- Ejemplo de dominio: la tienda de la «Panadería La Espiga» (productos Pan de bono 2500, Almojábana 2200, Mantecada 3000, carrito, pedido). Español de Colombia, tuteo.
- Si algo del temario no existe en Angular 22.3 o cambió, enseña lo real y dilo en una frase dentro del capítulo. Ejemplos conocidos: `ng g s` crea servicios con `@Service()` (enseña también `@Injectable({ providedIn: 'root' })` porque está en todos los proyectos existentes); `httpResource` no necesita `provideHttpClient`; en Angular 22 el modo de detección de cambios por defecto parece ser OnPush (la migración de 21→22 agrega `ChangeDetectionStrategy.Eager` para conservar el comportamiento viejo): **verifícalo**.

## Animaciones de «código vivo»

Modelo: `/home/claude/wt/web/src/app/animations/codigo-vivo/codigo-vivo-model.ts` (léelo completo). Cada paso es una foto completa de los archivos; a la derecha va la página (`preview`, HTML con clases: usa `<div class="cv-h1">` en vez de `<h1>`; botones falsos con `<span class="cv-btn-falso">`; mira `fillPreview` y las clases `cv-*` en `codigo-vivo-model.ts` y `codigo-vivo.scss`), o la terminal (`output: { cmd, lines }`) para comandos, o un error (`previewError`). Los pasos con `controls` («Tu turno») dejan tocar botones o escribir y la página cambia (`%n%`, `%valor%`…). Pon al menos un paso «Tu turno» cuando el tema lo permita.

- Una animación por tema, de 3 a 5 pasos. `caption`: una o dos frases cortas.
- Nombres de animación: `a<NN>-<algo>` con NN de dos dígitos del capítulo (ej. `a08-input-required`). Constantes: `A08_INPUT_REQUIRED`.
- Tu archivo: `/tmp/stage/out/anim-capNN.ts`, que empieza con `import { CONSOLA, LiveCodeConfig, LiveFile, TERMINAL } from './codigo-vivo-model';` (importa solo lo que uses) y exporta las constantes `LiveCodeConfig`. Encabeza con un comentario de qué se probó y con qué versión.
- Lista de registro: `/tmp/stage/out/anim-capNN.json` = `[["a08-input-required", "Angular: input.required()", "A08_INPUT_REQUIRED"], ...]`.
- Comprueba que compila: `mkdir -p /tmp/stage/check-NN && cp /home/claude/wt/web/src/app/animations/codigo-vivo/codigo-vivo-model.ts /tmp/stage/out/anim-capNN.ts /tmp/stage/check-NN/ && cd /tmp/stage/check-NN && /tmp/ngp/viejo/node_modules/.bin/tsc --noEmit --strict --target es2022 --moduleResolution bundler --module es2022 *.ts`.

## Verificación (obligatoria): nada sin probar

Todo el código que aparece (animaciones y pasos) se prueba en Angular 22.3 antes de entregarlo. Las salidas, mensajes de error, tamaños y textos que muestres deben ser los reales.

- Tu laboratorio: `cp -r /tmp/stage/base /tmp/stage/lab-NN` y luego, dentro, `rm node_modules && ln -s /tmp/ngp/viejo/node_modules node_modules` (ya trae Angular 22.3, @angular/forms, cdk, material, ssr, platform-server, @ngrx/store, effects y signals, @testing-library/angular, vitest). **No instales paquetes** (el disco está casi lleno); si falta uno, dilo en tu reporte.
- `npx ng build` para compilar; `npx ng test --watch=false` para pruebas.
- Para ver la página: sirve `dist/<proyecto>/browser` con `python3 /tmp/spa.py` desde esa carpeta (escucha en 127.0.0.1:4310; cambia el puerto copiando el script si otro agente lo usa: usa el puerto 43NN, NN = tu primer capítulo) y recórrela con Playwright: `import { chromium } from '/home/claude/wt/web/node_modules/playwright/index.mjs';`. Los scripts de prueba van en `/tmp/stage/lab-NN/`.
- Los errores que enseñes: provócalos de verdad y copia el mensaje (`ng build` o la consola del navegador).
- Al terminar, borra `dist/` y `.angular/` de tu laboratorio.

## Revisión antes de entregar

1. `cd /home/claude/wt/web && node -e "import('./scripts/quality-rules.mjs').then(q=>console.log(q.revisarCapitulo(require('fs').readFileSync('/tmp/stage/out/modulo-NN.md','utf8'))))"` debe dar `[]`.
2. Todas las animaciones que nombras en el md existen en tu json o ya existen en el repo.
3. El tsc del archivo de animaciones no da errores.

## Reporte final (tu última respuesta)

Breve: capítulos entregados, temas de cada uno, qué se probó, qué NO se pudo probar y por qué, y cualquier cosa del temario que en Angular 22.3 sea distinta.
