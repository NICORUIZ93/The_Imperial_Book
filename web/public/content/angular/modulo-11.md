# Módulo 11: Pruebas

**Objetivo:** escribir pruebas que revisan solas que el carrito suma bien y que la página cambia al tocar un botón, y entender qué dicen cuando fallan.

**Fuente:** documentación oficial de Angular 22. Los proyectos nuevos traen **Vitest**. Probado con Angular CLI 22.3.

En cada ejemplo, el último paso tiene el código completo: escríbelo en tu aplicación (carpeta `src/app`, capítulo 0) y guarda; tu página debe verse igual.

## Aprende construyendo

### Tema 1: Una prueba · Básico · 15 min

#### Explicación

Probar a mano cada cambio es lento y se olvidan cosas. Una **prueba** es código que usa tu código y revisa el resultado; corre en segundos cada vez que quieras.

#### Ejemplos

```animacion
ng-prueba
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Probar el contador del capítulo 6
paso: En `contador.spec.ts`: `const contador = TestBed.inject(Contador);` y `contador.sumar();`.
paso: La revisión: `expect(contador.doble()).toBe(2);`.
paso: `ng test`: pasa. Si cambias el `computed` a `* 3`, falla y dice qué esperaba y qué llegó.
```

```pasos
titulo: Ejemplo 2 · Comparar una lista
paso: `carrito.agregar({ nombre: 'Pan', precio: 2500 });` y `expect(carrito.items()).toBe([{ nombre: 'Pan', precio: 2500 }]);`.
paso: Falla: «Compared values have no visual difference». Se ven iguales, pero `toBe` pregunta si son el mismo objeto, y son dos listas distintas.
paso: Para listas y objetos se usa `toEqual`, que compara el contenido: `expect(carrito.items()).toEqual([{ nombre: 'Pan', precio: 2500 }]);`. Pasa.
```

#### Ejercicios

```practica
id: ng11-e1
tipo: escalon
nivel: 1
pregunta: ¿Qué comando corre las pruebas una sola vez, sin quedarse esperando cambios?
texto: ng test --watch=false
texto: npx ng test --watch=false
pista: Explicación, último paso.
paso: `ng test` corre las pruebas; `--watch=false` hace que termine al acabar.
paso: Respuesta: `ng test --watch=false`.
```

```practica
id: ng11-e2
tipo: escalon
nivel: 2
pregunta: Dentro de una prueba, escribe la línea que pide el servicio `Sesion` y lo guarda en `sesion`.
texto: const sesion = TestBed.inject(Sesion);
texto: const sesion = TestBed.inject(Sesion)
pista: Explicación, paso 2.
paso: En las pruebas se usa `TestBed.inject`.
paso: Respuesta: `const sesion = TestBed.inject(Sesion);`.
```

```practica
id: ng11-e3
tipo: escalon
nivel: 3
pregunta: Escribe la revisión que espera que `carrito.total()` sea 0.
texto: expect(carrito.total()).toBe(0);
texto: expect(carrito.total()).toBe(0)
pista: Explicación, paso 4.
paso: `expect(valor).toBe(esperado)`.
paso: Respuesta: `expect(carrito.total()).toBe(0);`.
```

### Tema 2: Probar un componente · Básico · 15 min

#### Explicación

Probar una función es fácil: se llama y se revisa lo que devuelve. Un componente tiene HTML, así que la prueba lo crea, lo toca como lo haría una persona y revisa el texto que se ve.

#### Ejemplos

```animacion
ng-prueba-componente
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Dos clics
paso: `const pagina: HTMLElement = fixture.nativeElement;` y dos veces `pagina.querySelector('button')!.click();`.
paso: `await fixture.whenStable();` antes de revisar.
paso: `expect(pagina.textContent).toContain('Valor: 2');`. El `!` le dice a TypeScript que el botón sí existe.
```

```pasos
titulo: Ejemplo 2 · Darle inputs al componente
paso: Para `Detalle` del capítulo 7, que recibe `cat` e `id`: `const fixture = TestBed.createComponent(Detalle);`.
paso: `fixture.componentRef.setInput('cat', 'pan');` y `fixture.componentRef.setInput('id', '7');`: hace lo que haría la ruta.
paso: `await fixture.whenStable();` y `expect(fixture.nativeElement.textContent).toContain('Categoría pan, producto 7');`.
```

#### Ejercicios

```practica
id: ng11-e4
tipo: escalon
nivel: 4
pregunta: Escribe la línea que espera a que Angular actualice la página después de un clic.
texto: await fixture.whenStable();
texto: await fixture.whenStable()
pista: Mira el ejemplo de este tema.
paso: Hay que esperar con `await`.
paso: Respuesta: `await fixture.whenStable();`.
```

### Tema 3: El error más común · Básico · 15 min

#### Explicación

Revisar antes de que Angular actualice la página.

**Pruebas que no se pisan.** El carrito del capítulo 10 guarda en `localStorage`; si una prueba deja productos, la siguiente empieza con ellos.

#### Ejemplos

```animacion
ng-prueba-falla
```

```pasos
titulo: Elegir las pruebas que valen la pena
paso: **Lo que hace el usuario:** tocar un botón, llenar un formulario, y que se vea el resultado correcto.
paso: **Las cuentas:** totales, descuentos, lo que se calcula con `computed`.
paso: **Los casos borde:** carrito vacío, un producto con precio 0, un formulario incompleto.
paso: **No hace falta probar Angular:** que `@for` repite o que `signal` guarda un valor ya lo prueba Angular.
```

```pasos
titulo: Empezar cada prueba limpia
paso: **El problema.** La primera prueba agrega pan; la segunda espera un carrito vacío y encuentra el pan de la anterior.
paso: **beforeEach** corre antes de cada `it`: `beforeEach(() => localStorage.clear());`.
paso: **Resultado.** Cada prueba empieza desde cero y no depende del orden.
```

#### Ejercicios

```practica
id: ng11-e5
tipo: escalon
nivel: 5
pregunta: Vitest dice `Expected: "Total: 2500"` y `Received: "…Total: 0"` justo después de un clic. ¿Qué falta?
opciones:
- Más productos en el carrito
- [x] `await fixture.whenStable()` entre el clic y el `expect`
- Cambiar `toContain` por `toBe`
pista: Mira el ejemplo de este tema.
paso: La página todavía no se había actualizado cuando se revisó.
paso: Se espera con `await fixture.whenStable()` antes del `expect`.
```
