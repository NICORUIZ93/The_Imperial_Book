# Módulo 23: Testing E2E

**Objetivo:** escribir pruebas de punta a punta con Playwright que abren la tienda en un navegador de verdad, agregan productos al carrito y revisan el total, buscando los elementos por su rol y sin esperas fijas.

**Fuente:** documentación oficial de Angular 22 (angular.dev) y de Playwright. Probado el 8 de diciembre de 2026 con Angular 22.3 y Playwright 1.58: la tienda se compiló con `ng build` y cada prueba de este capítulo se corrió con Playwright en Chromium; las salidas son las reales (los tiempos entre paréntesis cambian en cada corrida). `npm init playwright` y Cypress no se ejecutaron en el laboratorio.

En cada ejemplo, el último paso tiene el código completo: escríbelo en tu aplicación (carpeta `src/app`, capítulo 0) y guarda; tu página debe verse igual.

## Aprende construyendo

### Tema 1: Qué es una prueba E2E · Básico · 10 min

#### Explicación

Una **prueba E2E** (end to end, de punta a punta) abre la aplicación completa en un navegador de verdad y la usa como una persona: entra a la página, toca botones, escribe y lee lo que aparece. Las pruebas unitarias del capítulo 22 revisan piezas sueltas y corren en milisegundos; una E2E revisa que todo funcione junto, pero tarda segundos. Por eso se escriben pocas, para los caminos importantes: comprar, iniciar sesión.

#### Ejemplos

```animacion
a23-e2e
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Qué prueba cada una
paso: **Unitaria:** que `total()` del carrito sume 2500 + 3000. No hay navegador.
paso: **E2E:** que una persona entre a la tienda, toque dos botones y vea «Total: 5500». Pasa por el HTML, los estilos, los clics y el carrito a la vez.
paso: Si la E2E falla y las unitarias pasan, el problema está en cómo se unen las piezas.
```

### Tema 2: Playwright · Básico · 20 min

#### Explicación

**Playwright** es una herramienta para controlar navegadores (Chromium, Firefox y WebKit) desde código. Se agrega al proyecto con `npm init playwright@latest`, que pregunta si usar TypeScript, en qué carpeta poner las pruebas y si descargar los navegadores. Las pruebas se corren con `npx playwright test`, con la aplicación encendida en otra terminal (`ng serve`).

#### Ejemplos

```animacion
a23-playwright
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Instalarlo en tu proyecto
paso: En la carpeta del proyecto: `npm init playwright@latest`.
paso: Elige TypeScript, la carpeta `e2e` y deja que descargue los navegadores.
paso: Crea `playwright.config.ts` y una prueba de ejemplo. En este curso el laboratorio ya tenía Playwright instalado, así que este paso no se ejecutó aquí.
```

```pasos
titulo: Ejemplo 2 · Correr un solo archivo
paso: Con `ng serve` encendido, en otra terminal: `npx playwright test e2e/tienda.spec.ts`.
paso: La salida dice `Running 1 test using 1 worker` y luego `✓` con el nombre de la prueba.
paso: La carpeta `e2e/` queda fuera de `src/`, así que `ng test` no la mezcla con las pruebas unitarias.
```

### Tema 3: Selectores por rol: getByRole · Básico · 15 min

#### Explicación

Un **selector** (locator) dice qué elemento buscar en la página. **getByRole** busca como lo haría una persona (o un lector de pantalla): por **rol** (`button`, `heading`, `listitem`, `link`) y por **nombre**, que es el texto visible. **getByText** busca un texto. Estos selectores no dependen de clases de CSS ni de la estructura del HTML.

#### Ejemplos

```animacion
a23-getbyrole
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Cuando coincide con varios
paso: El nombre se busca como un pedazo del texto, sin importar mayúsculas: `'agregar alm'` encuentra «Agregar Almojábana».
paso: Por eso `page.getByRole('button', { name: 'Agregar' }).click()` falla.
paso: Playwright dice `strict mode violation: getByRole('button', { name: 'Agregar' }) resolved to 3 elements` y lista los tres botones.
paso: No adivina cuál tocar: pide un nombre que señale uno solo, como `'Agregar Pan de bono'`.
```

```pasos
titulo: Ejemplo 2 · El nombre exacto
paso: Agrega `exact: true`: `getByRole('button', { name: 'Agregar Pan', exact: true })`.
paso: Ahora el nombre tiene que ser el texto completo, y «Agregar Pan» no existe.
paso: La prueba espera y falla con `TimeoutError: locator.click: Timeout 3000ms exceeded.` (con `click({ timeout: 3000 })`).
```

### Tema 4: Esperar sin sleeps · Intermedio · 15 min

#### Explicación

Una página real no está lista al instante: los productos llegan del servidor un momento después. Playwright **espera solo**: `click()` espera a que el botón exista y se pueda tocar, y `await expect(...)` vuelve a mirar hasta que se cumpla, por 5 segundos. Un **sleep** (esperar un tiempo fijo, como `waitForTimeout(2000)`) es mala idea: si el servidor tarda más, falla; si tarda menos, pierdes tiempo.

#### Ejemplos

```animacion
a23-esperar
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · El clic ya espera
paso: En la prueba de la tienda, `getByRole('button', { name: 'Agregar Pan de bono' }).click()` va justo después de `goto`.
paso: Los botones aparecen un segundo después, y aun así la prueba pasa.
paso: `click()` esperó a que el botón apareciera: no hizo falta escribir ninguna espera.
```

```pasos
titulo: Ejemplo 2 · Por qué no usar waitForTimeout
paso: `await page.waitForTimeout(2000);` antes de contar los productos hace pasar la prueba.
paso: Pero siempre espera 2 segundos, aunque los productos lleguen en 1.
paso: Y si un día el servidor tarda 3, falla. `toHaveCount(3)` espera lo justo.
```

### Tema 5: Cypress · Básico · 10 min

#### Explicación

**Cypress** es otra herramienta muy usada para pruebas E2E. La idea es la misma que en Playwright: abrir la aplicación, tocar y revisar. Cambia la forma de escribir: los comandos empiezan por `cy.` y se encadenan, y también espera solo. En este curso no se pudo ejecutar Cypress en el laboratorio, así que aquí solo se muestra cómo se lee.

#### Ejemplos

```pasos
titulo: Ejemplo 1 · La misma prueba, escrita con Cypress
paso: `cy.visit('/')` abre la tienda, como `page.goto('/')`.
paso: `cy.contains('button', 'Agregar Pan de bono').click()` toca el botón que tiene ese texto.
paso: `cy.contains('Total: 2500')` revisa que el texto aparezca.
paso: Este código no se ejecutó en el laboratorio: tómalo como guía para reconocer Cypress en un proyecto.
```

```pasos
titulo: Ejemplo 2 · Cuál usar
paso: Si el proyecto ya usa una de las dos, sigue con esa: lo importante es tener pruebas de los caminos principales.
paso: Para un proyecto nuevo, este curso usa Playwright porque se pudo probar aquí.
paso: Las buenas costumbres valen en las dos: buscar por texto y rol, y no usar esperas fijas.
```

### Tema 6: El error más común: un selector frágil · Básico · 15 min

#### Explicación

Un **selector frágil** depende de algo que cambia sin que cambie lo que ve la persona: una clase de CSS, el orden de los elementos o un `div > span:nth-child(2)`. Cuando alguien cambia el color del botón, la prueba se rompe aunque la tienda funcione. Buscar por rol y por texto hace que la prueba falle solo cuando de verdad algo se dañó.

#### Ejemplos

```animacion
a23-selector-fragil
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Leer el fallo
paso: `Test timeout of 30000ms exceeded.`: la prueba se quedó esperando 30 segundos, el máximo de una prueba.
paso: `waiting for locator('.boton-azul').first()`: lo que esperaba era un elemento con esa clase.
paso: Abre la página: si el botón se ve y funciona, el problema es el selector, no la tienda.
```
