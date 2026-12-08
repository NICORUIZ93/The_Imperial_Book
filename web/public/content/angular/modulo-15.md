# Módulo 15: Pruebas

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
titulo: Ejemplo 1 · Probar el contador del capítulo 10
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
paso: Para `Detalle` del capítulo 11, que recibe `cat` e `id`: `const fixture = TestBed.createComponent(Detalle);`.
paso: `fixture.componentRef.setInput('cat', 'pan');` y `fixture.componentRef.setInput('id', '7');`: hace lo que haría la ruta.
paso: `await fixture.whenStable();` y `expect(fixture.nativeElement.textContent).toContain('Categoría pan, producto 7');`.
```

### Tema 3: El error más común · Básico · 15 min

#### Explicación

Revisar antes de que Angular actualice la página.

**Pruebas que no se pisan.** El carrito del capítulo 14 guarda en `localStorage`; si una prueba deja productos, la siguiente empieza con ellos.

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
