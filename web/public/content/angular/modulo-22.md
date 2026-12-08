# Módulo 22: Testing con Vitest

**Objetivo:** escribir pruebas unitarias con Vitest para servicios, signals, componentes y peticiones HTTP, buscando los elementos como lo haría una persona, y entender qué dice una prueba cuando falla.

**Fuente:** documentación oficial de Angular 22 (angular.dev). Probado el 8 de diciembre de 2026 con Angular 22.3: cada archivo `.spec.ts` de este capítulo se ejecutó con `ng test --watch=false` y las salidas que ves son las reales (sin las líneas de hora y duración), incluidas las de las pruebas que fallan.

En cada ejemplo, el último paso tiene el código completo: escríbelo en tu aplicación (carpeta `src/app`, capítulo 0) y guarda; tu página debe verse igual.

## Aprende construyendo

### Tema 1: Vitest, el runner por defecto · Básico · 10 min

#### Explicación

Una **prueba unitaria** (unit test) es código que usa una parte pequeña de tu aplicación y revisa el resultado, sin abrir el navegador. El programa que encuentra y corre las pruebas se llama **runner**. Desde Angular 21, `ng new` trae **Vitest** como runner, y **jsdom**, un navegador de mentira donde viven los componentes durante la prueba. Antes se usaban Karma y Jasmine.

#### Ejemplos

```animacion
a22-vitest
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Dónde van las pruebas
paso: Cada prueba vive al lado de lo que prueba, con `.spec.ts` al final: `carrito.ts` y `carrito.spec.ts`.
paso: `ng test` busca solo todos los archivos `.spec.ts` dentro de `src/`.
paso: `ng g s carrito` ya crea `carrito.spec.ts` con una prueba de ejemplo.
```

```pasos
titulo: Ejemplo 2 · Correr un solo archivo
paso: Cuando hay muchas pruebas, puedes correr solo las de un archivo.
paso: `ng test --watch=false --include src/app/carrito.spec.ts`.
paso: Vitest corre solo ese archivo y muestra su resumen: `Test Files  1 passed (1)`.
```

### Tema 2: describe, it y expect · Básico · 15 min

#### Explicación

Una prueba tiene tres palabras clave. **describe** agrupa pruebas bajo un nombre, por ejemplo el de la pieza que pruebas. **it** es una prueba, y su nombre dice qué debería pasar. **expect** hace la revisión: `expect(resultado).toBe(4700)` significa «espero que el resultado sea 4700». Si no lo es, la prueba falla y Vitest dice qué esperaba y qué recibió.

#### Ejemplos

```animacion
a22-describe
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Una prueba que falla
paso: Cambia la revisión a `expect(sumar(2500, 2200)).toBe(4800);`.
paso: Corre `ng test --watch=false`.
paso: Vitest dice `AssertionError: expected 4700 to be 4800 // Object.is equality`.
paso: Debajo marca con `^` la línea exacta del `expect` que falló.
```

```pasos
titulo: Ejemplo 2 · toBe y toEqual
paso: `expect(carrito.items()).toBe([{ nombre: 'Pan de bono', precio: 2500 }]);` falla, aunque se ve igual.
paso: Vitest dice `Compared values have no visual difference.`: `toBe` pregunta si es el mismo objeto, y son dos listas distintas.
paso: Para listas y objetos usa `toEqual`, que compara el contenido. Pasa.
```

### Tema 3: TestBed y TestBed.inject · Básico · 15 min

#### Explicación

Los servicios de Angular se crean con inyección de dependencias, así que en la prueba no se hace `new Carrito()`. **TestBed** arma un Angular pequeño solo para las pruebas, y **TestBed.inject(Carrito)** pide el servicio, igual que `inject()` en un componente. **beforeEach** corre antes de cada `it`, y Angular reinicia TestBed entre prueba y prueba: cada una empieza con un carrito nuevo.

#### Ejemplos

```animacion
a22-testbed
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Las pruebas no se pisan
paso: Una prueba agrega un pan de bono al carrito.
paso: La siguiente revisa `expect(TestBed.inject(Carrito).items()).toEqual([]);`.
paso: Pasa: TestBed creó un carrito nuevo para la segunda prueba.
```

### Tema 4: ComponentFixture y whenStable · Básico · 20 min

#### Explicación

Para probar un componente, **TestBed.createComponent(App)** lo crea y devuelve un **ComponentFixture**: el componente junto con su HTML. `nativeElement` es ese HTML, como lo vería el navegador. **whenStable()** espera a que Angular termine de actualizar la página; por eso se usa después de crear el componente y después de cada clic.

#### Ejemplos

```animacion
a22-fixture
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Revisar un párrafo exacto
paso: Después del clic y de `await fixture.whenStable();`, toma el segundo párrafo: `pagina.querySelectorAll('p')[1]`.
paso: La revisión: `expect(pagina.querySelectorAll('p')[1].textContent).toBe('Total: 2500');`.
paso: Pasa. `toContain` busca un pedazo del texto; `toBe` exige el texto completo.
```

### Tema 5: Angular Testing Library · Intermedio · 20 min

#### Explicación

**Angular Testing Library** (`@testing-library/angular`) prueba los componentes como los usa una persona: busca «el botón que dice Agregar pan de bono», no `querySelector('button')`. **render** crea el componente y espera a que se pinte; **screen.getByRole** busca por **rol** (botón, encabezado, casilla) y nombre visible; **fireEvent.click** toca. Se instala aparte con npm; en el laboratorio funcionó con Angular 22.3.

#### Ejemplos

```animacion
a22-testing-library
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Cuando el nombre no coincide
paso: Cambia la búsqueda a `screen.getByRole('button', { name: 'Agregar pan' })`.
paso: La prueba falla: `Unable to find an accessible element with the role "button" and name "Agregar pan"`.
paso: Debajo, la librería lista lo que sí encontró: `button: Name "Agregar pan de bono"`. El nombre tiene que ser el texto completo.
```

```pasos
titulo: Ejemplo 2 · userEvent
paso: La documentación de Testing Library recomienda `userEvent`, que imita mejor a una persona (teclas, foco, clic).
paso: Viene en otro paquete, `@testing-library/user-event`, que se instala aparte.
paso: En el laboratorio de este curso no estaba instalado, así que los ejemplos usan `fireEvent`, que viene incluido.
```

### Tema 6: Pruebas de signals y computed · Básico · 15 min

#### Explicación

Un **signal** se lee en una prueba igual que en la aplicación: llamándolo. Un **computed** entrega el valor nuevo en cuanto lo lees, así que después de `carrito.agregar(...)` el total ya está listo, sin esperar nada. Por eso las pruebas de servicios con signals son las más sencillas: llamar, revisar.

#### Ejemplos

```animacion
a22-signals
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Un signal suelto
paso: Dentro de un `it`: `const n = signal(1);` y `const doble = computed(() => n() * 2);`.
paso: Cambia el valor: `n.set(5);`.
paso: Revisa: `expect(doble()).toBe(10);`. Pasa, sin TestBed: un signal no necesita a Angular para funcionar.
```

### Tema 7: Pruebas de HTTP: provideHttpClientTesting y HttpTestingController · Intermedio · 20 min

#### Explicación

Una prueba no debe depender de un servidor real: puede estar apagado o cambiar sus datos. **provideHttpClientTesting()** cambia el servidor por uno de mentira, y **HttpTestingController** lo controla: `expectOne` revisa que se pidió una dirección y `flush` responde con los datos que tú decides. `verify()` falla si quedó alguna petición sin responder.

#### Ejemplos

```animacion
a22-http
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Una petición olvidada
paso: En una prueba, pide los productos sin responder: `TestBed.inject(Catalogo).productos().subscribe();`.
paso: Al final, `http.verify();`.
paso: Falla: `Error: Expected no open requests, found 1: GET /api/productos`.
```

### Tema 8: Pruebas de HTTP con httpResource · Intermedio · 15 min

#### Explicación

`httpResource` usa `HttpClient` por dentro, así que se prueba con el mismo servidor de mentira. La diferencia es el momento: `httpResource` no pide apenas se crea, sino cuando Angular revisa los cambios. **TestBed.tick()** hace esa revisión en la prueba; luego se responde con `flush` y se espera con `whenStable()` para leer `value()`.

#### Ejemplos

```animacion
a22-http-resource
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Sin TestBed.tick()
paso: Quita la línea `TestBed.tick();`.
paso: Corre la prueba.
paso: Falla en `expectOne`: `Error: Expected one matching request for criteria "Match URL: /api/productos", found none.` La petición todavía no había salido.
```

### Tema 9: El error más común: revisar antes de whenStable · Básico · 10 min

#### Explicación

Al tocar un botón, el dato cambia al instante, pero Angular pinta la página un momento después. Si la prueba revisa el texto justo después del clic, encuentra la página vieja y falla, aunque el código esté bien. La solución es esperar con `await fixture.whenStable()` antes de revisar (o usar `findBy` de Testing Library).

#### Ejemplos

```animacion
a22-sin-whenstable
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Leer el fallo
paso: `Expected: "Total: 2500"` es lo que la prueba esperaba.
paso: `Received: "Agregar pan de bonoProductos: 0Total: 0"` es todo el texto que había: el botón y los dos párrafos, pegados.
paso: Dice «Total: 0»: la página no se había actualizado. Falta una espera, no hay un error en el carrito.
```
