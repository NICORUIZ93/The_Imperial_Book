# Módulo 11: Pruebas

**Objetivo:** escribir pruebas que revisan solas que el carrito suma bien y que la página cambia al tocar un botón, y entender qué dicen cuando fallan.

**Fuente:** documentación oficial de Angular 22 ([Pruebas](https://angular.dev/guide/testing)). Los proyectos nuevos traen **Vitest**. Probado con Angular CLI 22.3.

## Aprende construyendo

### Tema 1: Antes necesitas · Intermedio · 5 min

Los capítulos [6](/curso/angular/6) (servicios con `inject`) y [10](/curso/angular/10) (el carrito con `total`).

```practica
id: ng11-pre1
tipo: gancho
nivel: 1
pregunta: ¿Qué escribe un componente para pedir el servicio `Carrito`?
texto: inject(Carrito)
texto: carrito = inject(Carrito);
pista: Capítulo 6.
paso: Los servicios se piden con `inject`.
paso: Respuesta: `carrito = inject(Carrito);`.
```

### Tema 2: Explicación · Intermedio · 15 min

```video
id: pendiente
```

Probar a mano cada cambio es lento y se olvidan cosas. Una **prueba** es código que usa tu código y revisa el resultado; corre en segundos cada vez que quieras ([Pruebas](https://angular.dev/guide/testing)).

```animacion
ng-prueba
```

### Tema 3: Subir de nivel · Intermedio · 30 min

**Nivel 1 · Probar un componente.**

```animacion
ng-prueba-componente
```

**Nivel 2 · El error más común.** Revisar antes de que Angular actualice la página.

```animacion
ng-prueba-falla
```

**Nivel 3 · Qué probar.**

```pasos
titulo: Elegir las pruebas que valen la pena
paso: **Lo que hace el usuario:** tocar un botón, llenar un formulario, y que se vea el resultado correcto.
paso: **Las cuentas:** totales, descuentos, lo que se calcula con `computed`.
paso: **Los casos borde:** carrito vacío, un producto con precio 0, un formulario incompleto.
paso: **No hace falta probar Angular:** que `@for` repite o que `signal` guarda un valor ya lo prueba Angular.
```

**Nivel 4 · Pruebas que no se pisan.** El carrito del capítulo 10 guarda en `localStorage`; si una prueba deja productos, la siguiente empieza con ellos.

```pasos
titulo: Empezar cada prueba limpia
paso: **El problema.** La primera prueba agrega pan; la segunda espera un carrito vacío y encuentra el pan de la anterior.
paso: **beforeEach** corre antes de cada `it`: `beforeEach(() => localStorage.clear());`.
paso: **Resultado.** Cada prueba empieza desde cero y no depende del orden.
```

### Tema 4: Tu práctica · Intermedio · 20 min

Escribe el código tal cual; no importan los espacios ni las mayúsculas.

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

```practica
id: ng11-e4
tipo: escalon
nivel: 4
pregunta: Escribe la línea que espera a que Angular actualice la página después de un clic.
texto: await fixture.whenStable();
texto: await fixture.whenStable()
pista: Nivel 1.
paso: Hay que esperar con `await`.
paso: Respuesta: `await fixture.whenStable();`.
```

```practica
id: ng11-e5
tipo: escalon
nivel: 5
pregunta: Vitest dice `Expected: "Total: 2500"` y `Received: "…Total: 0"` justo después de un clic. ¿Qué falta?
opciones:
- Más productos en el carrito
- [x] `await fixture.whenStable()` entre el clic y el `expect`
- Cambiar `toContain` por `toBe`
pista: Nivel 2.
paso: La página todavía no se había actualizado cuando se revisó.
paso: Se espera con `await fixture.whenStable()` antes del `expect`.
```

### Tema 5: ¿Qué método es? · Intermedio · 5 min

```practica
id: ng11-mix1
tipo: mezcla
nivel: 2
pregunta: Quieres probar que `total` suma bien. ¿Cómo empiezas?
opciones:
- [x] `TestBed.inject(Carrito)`
- `TestBed.createComponent(App)`
- Abrir el navegador
pista: Es un servicio.
paso: `total` está en el servicio.
paso: Para un servicio basta `TestBed.inject`; no hace falta crear ningún componente.
```

```practica
id: ng11-mix2
tipo: mezcla
nivel: 3
pregunta: Quieres probar que al tocar «Vaciar» la página dice «Tu carrito está vacío». ¿Cómo empiezas?
opciones:
- `TestBed.inject(Carrito)`
- [x] `TestBed.createComponent(...)` del componente que tiene el botón
- `localStorage.clear()`
pista: Hay una página y un botón.
paso: Hay que tocar un botón y leer la página.
paso: Eso pide crear el componente con `createComponent`.
```

```practica
id: ng11-mix3
tipo: mezcla
nivel: 3
pregunta: Una prueba pasa sola pero falla cuando corren todas. ¿Qué revisas?
opciones:
- La versión de Angular
- [x] Que cada prueba empiece limpia, por ejemplo con `beforeEach`
- Que `expect` esté bien escrito
pista: Nivel 4.
paso: Si depende del orden, otra prueba dejó algo guardado.
paso: Con `beforeEach` cada prueba empieza desde cero.
```

### Tema 6: De la documentación · Intermedio · 10 min

En [Pruebas](https://angular.dev/guide/testing) (en inglés) vas a reconocer:

- «New projects include `vitest` and `jsdom` by default»: los proyectos nuevos ya traen Vitest, como en este capítulo.
- «The `ng test` command builds the application in watch mode and launches the Vitest test runner»: `ng test` construye y corre Vitest, mirando cambios hasta que lo detengas (por eso `--watch=false` en la práctica).
