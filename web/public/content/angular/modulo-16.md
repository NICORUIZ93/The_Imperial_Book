# Módulo 16: Proyecto final: la tienda completa

**Objetivo:** armar de principio a fin una tienda con todo lo del curso: páginas con rutas, productos desde un servidor, un carrito que se guarda, un formulario de pedido, pruebas y la construcción para publicarla.

**Fuente:** lo que viste en los capítulos 0 a 13. Probado el 8 de diciembre de 2026 con Angular 22.3: la tienda completa se construyó con `ng build`, se recorrió en el navegador y sus 9 pruebas pasan.

Cada tema agrega una parte a la misma aplicación. Escribe cada paso en tu proyecto y guarda; al final del tema, prueba lo que dice el último paso.

## Aprende construyendo

### Tema 1: Las páginas y el menú · Avanzado · 30 min

#### Explicación

Primero el esqueleto: las páginas vacías, las rutas y un menú. Las páginas que no se ven al abrir se cargan al visitarlas (capítulo 12), así la tienda abre rápido.

#### Ejemplos

```pasos
titulo: Ejemplo 1 · Crear el proyecto y las páginas
paso: `ng new tienda` y, dentro de la carpeta, `ng g c inicio`, `ng g c productos`, `ng g c detalle`, `ng g c carrito-pagina`, `ng g c pedido` y `ng g c no-encontrada`.
paso: En `app.config.ts`: `provideRouter(routes, withComponentInputBinding())`, para leer el `:id` con `input()` (capítulo 7).
paso: En `inicio/inicio.html`: `<h1>Panadería La Espiga</h1>`. En `no-encontrada/no-encontrada.html`: `<p>Esta página no existe.</p>`.
```

```pasos
titulo: Ejemplo 2 · Las rutas
paso: En `app.routes.ts`, primero las que cargan al abrir: `{ path: '', component: Inicio }`.
paso: Las demás, al visitarlas: `{ path: 'productos', loadComponent: () => import('./productos/productos').then(m => m.Productos) }`, y lo mismo para `productos/:id` (Detalle), `carrito` (CarritoPagina) y `pedido` (Pedido).
paso: Al final, la que atrapa todo: `{ path: '**', component: NoEncontrada }`.
```

```pasos
titulo: Ejemplo 3 · El menú
paso: En `app.ts`: `imports: [RouterOutlet, RouterLink, RouterLinkActive]`.
paso: En `app.html`, arriba del `<router-outlet />`: `<a routerLink="/" routerLinkActive="activo" [routerLinkActiveOptions]="{ exact: true }">Inicio</a>` y `<a routerLink="/productos" routerLinkActive="activo">Productos</a>`.
paso: `{ exact: true }` hace que Inicio solo se marque en `/`, porque todas las direcciones empiezan con `/`. Prueba: `npm start`, toca Productos y luego escribe `/xyz` en la dirección: «Esta página no existe».
```

#### Ejercicios

```practica
id: ng16-e1
tipo: escalon
nivel: 2
pregunta: Escribe la ruta que carga `Pedido` (archivo `./pedido/pedido`) solo cuando alguien entra a `/pedido`.
texto: { path: 'pedido', loadComponent: () => import('./pedido/pedido').then(m => m.Pedido) }
texto: { path: 'pedido', loadComponent: () => import('./pedido/pedido').then(m => m.Pedido) },
texto: { path: 'pedido', loadComponent: () => import('./pedido/pedido').then((m) => m.Pedido) }
pista: Igual que la de productos del ejemplo 2.
paso: `loadComponent` con `import()` del archivo y `.then` para sacar la clase.
paso: Respuesta: `{ path: 'pedido', loadComponent: () => import('./pedido/pedido').then(m => m.Pedido) }`.
```

```practica
id: ng16-e2
tipo: escalon
nivel: 2
pregunta: Sin `[routerLinkActiveOptions]="{ exact: true }"`, ¿qué pasa con el enlace de Inicio al estar en `/productos`?
opciones:
- No pasa nada
- [x] También queda marcado, porque `/productos` empieza con `/`
- Desaparece del menú
pista: Ejemplo 3, último paso.
paso: `routerLinkActive` marca el enlace si la dirección empieza con la suya.
paso: `exact: true` pide que sea exactamente `/`.
```

### Tema 2: El catálogo · Avanzado · 30 min

#### Explicación

Los productos vienen de un servidor con `httpResource` (capítulo 8). Mientras construyes, el «servidor» son archivos JSON en la carpeta `public`; después solo cambia la dirección.

#### Ejemplos

```pasos
titulo: Ejemplo 1 · Los datos
paso: En `src/app/producto.ts`: `export interface Producto { id: number; nombre: string; precio: number; }`.
paso: En `public/productos.json`: `[{ "id": 1, "nombre": "Pan de bono", "precio": 2500 }, { "id": 2, "nombre": "Almojábana", "precio": 2200 }, { "id": 3, "nombre": "Mantecada", "precio": 3000 }]`.
paso: Uno por producto en `public/productos/`: `1.json` con `{ "id": 1, "nombre": "Pan de bono", "precio": 2500 }`, y así el 2 y el 3.
```

```pasos
titulo: Ejemplo 2 · La lista
paso: En `Productos`: `productos = httpResource<Producto[]>(() => '/productos.json');` y `RouterLink` en `imports`.
paso: En el HTML: `@if (productos.isLoading()) { <p>Cargando…</p> } @else if (productos.error()) { <p>No se pudieron cargar los productos.</p> <button (click)="productos.reload()">Reintentar</button> }`.
paso: Y el `@else`: `@for (p of productos.value(); track p.id) { <p><a [routerLink]="['/productos', p.id]">{{ p.nombre }}</a> · {{ p.precio }}</p> }`. Se ven los tres panes.
```

```pasos
titulo: Ejemplo 3 · El detalle
paso: En `Detalle`: `id = input.required<string>();` y `producto = httpResource<Producto>(() => '/productos/' + this.id() + '.json');`.
paso: En el HTML: `@if (producto.error()) { <p>Ese producto no existe.</p> } @else if (producto.hasValue()) { <h1>{{ producto.value().nombre }}</h1> <p>Precio: {{ producto.value().precio }}</p> }`.
paso: Toca «Pan de bono»: la dirección es `/productos/1` y se ve su precio. En `/productos/9` dice «Ese producto no existe».
```

#### Ejercicios

```practica
id: ng16-e3
tipo: escalon
nivel: 3
pregunta: Escribe el enlace de cada producto `p` a su detalle, con `routerLink` y un arreglo.
texto: <a [routerLink]="['/productos', p.id]">{{ p.nombre }}</a>
texto: <a [routerLink]="['/productos', p.id]">{{p.nombre}}</a>
pista: Ejemplo 2, último paso.
paso: `[routerLink]` con corchetes recibe un arreglo: la ruta y el dato.
paso: Respuesta: `<a [routerLink]="['/productos', p.id]">{{ p.nombre }}</a>`.
```

```practica
id: ng16-e4
tipo: escalon
nivel: 3
pregunta: ¿Por qué en el detalle se revisa `producto.error()` antes de mostrar `producto.value()`?
opciones:
- Porque `error()` es más rápido
- [x] Porque si el pedido falló no hay producto, y leer `value()` rompería la página
- Porque Angular lo exige en todas las páginas
pista: Capítulo 8, tema 2.
paso: Un producto que no existe hace fallar el pedido.
paso: Primero se revisa el error; solo si hay valor se muestra.
```

### Tema 3: El carrito · Avanzado · 30 min

#### Explicación

El carrito lo usan el detalle, el menú y la página del carrito: va en un servicio (capítulo 6). Solo el servicio lo cambia y se guarda en el navegador para que sobreviva a recargar (capítulo 10).

#### Ejemplos

```pasos
titulo: Ejemplo 1 · El servicio
paso: `ng g s carrito`. En la clase: `private readonly _items = signal<Producto[]>(JSON.parse(localStorage.getItem('carrito') ?? '[]'));` y `readonly items = this._items.asReadonly();`.
paso: `readonly total = computed(() => this._items().reduce((suma, p) => suma + p.precio, 0));` y en el constructor `effect(() => localStorage.setItem('carrito', JSON.stringify(this._items())));`.
paso: Tres métodos: `agregar(producto: Producto) { this._items.update(lista => [...lista, producto]); }`, `quitar(id: number) { this._items.update(lista => lista.filter(p => p.id !== id)); }` y `vaciar() { this._items.set([]); }`.
```

```pasos
titulo: Ejemplo 2 · Agregar desde el detalle y verlo en el menú
paso: En `Detalle`: `carrito = inject(Carrito);` y dentro del `@else if`: `<button (click)="carrito.agregar(producto.value())">Agregar al carrito</button>`.
paso: En `App`: `carrito = inject(Carrito);` y en el menú `<a routerLink="/carrito" routerLinkActive="activo">Carrito ({{ carrito.items().length }})</a>`.
paso: Agrega dos panes de bono y una mantecada: el menú dice «Carrito (3)».
```

```pasos
titulo: Ejemplo 3 · La página del carrito
paso: En `CarritoPagina`: `carrito = inject(Carrito);` y `RouterLink` en `imports`.
paso: En el HTML: `@for (p of carrito.items(); track $index) { <p>{{ p.nombre }} · {{ p.precio }} <button (click)="carrito.quitar(p.id)">Quitar</button></p> } @empty { <p>El carrito está vacío.</p> }` y `<p>Total: {{ carrito.total() }}</p>`.
paso: `track $index` porque el mismo pan puede estar dos veces con el mismo `id`. Con el carrito anterior: «Total: 8000»; recarga y sigue igual; quita la mantecada y baja a 5000.
```

#### Ejercicios

```practica
id: ng16-e5
tipo: escalon
nivel: 4
pregunta: Escribe el método `quitar` del servicio, que recibe `id: number` y deja todos los productos con otro `id`.
texto: quitar(id: number) { this._items.update(lista => lista.filter(p => p.id !== id)); }
texto: quitar(id: number) { this._items.update((lista) => lista.filter((p) => p.id !== id)); }
pista: Ejemplo 1, último paso.
paso: `update` recibe la lista actual y devuelve una nueva.
paso: `filter` se queda con los productos cuyo `id` es distinto.
```

```practica
id: ng16-e6
tipo: escalon
nivel: 4
pregunta: En la página del carrito, ¿por qué `track $index` y no `track p.id`?
opciones:
- Porque `$index` es más corto
- [x] Porque el mismo producto puede estar dos veces y su `id` se repetiría
- Porque `p.id` no existe dentro de `@for`
pista: Ejemplo 3, último paso.
paso: `track` necesita algo distinto para cada fila.
paso: Dos panes de bono tienen el mismo `id`; su posición (`$index`) sí es distinta.
```

### Tema 4: El pedido · Avanzado · 30 min

#### Explicación

Para terminar la compra se piden nombre y correo con Signal Forms (capítulo 5). El botón no deja enviar hasta que los datos estén bien; al enviar, se vacía el carrito.

#### Ejemplos

```pasos
titulo: Ejemplo 1 · El formulario
paso: En `Pedido`: `carrito = inject(Carrito);`, `modelo = signal({ nombre: '', correo: '' });` y `FormField` en `imports`.
paso: Las reglas: `datos = form(this.modelo, (campo) => { required(campo.nombre); required(campo.correo); email(campo.correo); });`.
paso: En el HTML: `<label>Nombre <input [formField]="datos.nombre" /></label>` y `<label>Correo <input type="email" [formField]="datos.correo" /></label>`.
```

```pasos
titulo: Ejemplo 2 · El mensaje, solo después de escribir
paso: `@if (datos.correo().invalid() && datos.correo().touched()) { <p>Escribe un correo válido</p> }`.
paso: `touched()` es «ya pasó por el campo y salió». Sin él, el mensaje se vería antes de escribir nada.
paso: Escribe `ana@` y toca otro campo: aparece el mensaje. Escribe `ana@correo.co`: desaparece.
```

```pasos
titulo: Ejemplo 3 · Enviar
paso: `mensaje = signal('');` y `enviar() { this.mensaje.set('Gracias, ' + this.modelo().nombre + '. Tu pedido de ' + this.carrito.total() + ' va en camino.'); this.carrito.vaciar(); this.modelo.set({ nombre: '', correo: '' }); }`.
paso: El botón: `<button [disabled]="datos().invalid() || carrito.items().length === 0" (click)="enviar()">Enviar pedido</button>`.
paso: Encierra el formulario en `@if (mensaje()) { <p>{{ mensaje() }}</p> } @else { … }`. Con Ana y 5000 en el carrito: «Gracias, Ana. Tu pedido de 5000 va en camino.», y el menú vuelve a «Carrito (0)».
```

#### Ejercicios

```practica
id: ng16-e7
tipo: escalon
nivel: 4
pregunta: Escribe las reglas para que el correo sea obligatorio y tenga forma de correo.
texto: required(campo.correo); email(campo.correo);
texto: required(campo.correo); email(campo.correo)
texto: email(campo.correo); required(campo.correo);
pista: Ejemplo 1, paso 2.
paso: `required` no deja el campo vacío.
paso: `email` revisa que tenga forma de correo; vacío no se queja, por eso van las dos.
```

```practica
id: ng16-e8
tipo: escalon
nivel: 4
pregunta: ¿Por qué el botón también revisa `carrito.items().length === 0`?
opciones:
- Porque `invalid()` no funciona con correos
- [x] Para que no se pueda enviar un pedido con el carrito vacío
- Porque Angular lo pide en todos los botones
pista: Ejemplo 3, paso 2.
paso: El formulario puede estar bien aunque no haya nada que comprar.
paso: `||` apaga el botón si falla cualquiera de las dos condiciones.
```

### Tema 5: Probar y publicar · Avanzado · 30 min

#### Explicación

Antes de publicar: pruebas que revisan lo importante (capítulo 11) y `ng build` (capítulo 13). Aquí aparece un error real: la prueba que trae `ng new` deja de pasar cuando la aplicación crece.

#### Ejemplos

```pasos
titulo: Ejemplo 1 · Probar el carrito
paso: En `carrito.spec.ts`: `beforeEach(() => localStorage.clear());`, para que cada prueba empiece con el carrito vacío.
paso: `const carrito = TestBed.inject(Carrito);`, agrega un pan de bono (2500) y una mantecada (3000) y revisa `expect(carrito.total()).toBe(5500);`.
paso: Después `carrito.quitar(3);` y `expect(carrito.total()).toBe(2500);`. `ng test`: pasa.
```

```pasos
titulo: Ejemplo 2 · La prueba de App deja de pasar
paso: `ng test` falla en `app.spec.ts`: `NG0201: No provider found for ActivatedRoute`. El menú usa `routerLink`, y la prueba no tiene rutas.
paso: En `configureTestingModule`, agrega `providers: [provideRouter([])]` (con su `import` desde `@angular/router`).
paso: La otra prueba busca el título que traía `ng new`, que ya no existe. Cámbiala por algo que sí está: `expect(compiled.textContent).toContain('Carrito (0)');`. Ahora pasan todas.
```

```pasos
titulo: Ejemplo 3 · Construir y revisar
paso: `ng build`. En la prueba, «Initial total» quedó en 277,10 kB (unos 74 kB comprimidos).
paso: En «Lazy chunk files» aparecen `pedido` (54,18 kB, porque trae los formularios), `productos`, `carrito-pagina` y `detalle`: quien solo mira productos no descarga el formulario.
paso: Sube `dist/tienda/browser` al servidor con el respaldo a `index.html` (capítulo 13) y recarga en `/productos/1`: debe abrir.
```

#### Ejercicios

```practica
id: ng16-e9
tipo: escalon
nivel: 5
pregunta: Una prueba de un componente con `routerLink` falla con `NG0201: No provider found for ActivatedRoute`. ¿Qué agregas a `configureTestingModule`?
texto: providers: [provideRouter([])]
texto: providers: [provideRouter([])],
pista: Ejemplo 2.
paso: El error dice que falta el router.
paso: Respuesta: `providers: [provideRouter([])]`.
```

```practica
id: ng16-e10
tipo: escalon
nivel: 5
pregunta: ¿Por qué `pedido` pesa mucho más que las otras partes que se cargan después?
opciones:
- Porque tiene más HTML
- [x] Porque trae el código de los formularios, que solo usa esa página
- Porque `ng build` no la comprimió
pista: Ejemplo 3, paso 2.
paso: Signal Forms solo se usa en el pedido, así que su código viaja con esa página.
paso: Por eso conviene que se cargue al visitarla.
```
