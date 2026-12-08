# Módulo 20: Proyecto final: la tienda completa

**Objetivo:** armar de principio a fin una tienda con todo lo del curso: páginas con rutas, productos desde un servidor, un carrito que se guarda, un formulario de pedido, pruebas y la construcción para publicarla.

**Fuente:** lo que viste en los capítulos 4 a 17. Probado el 8 de diciembre de 2026 con Angular 22.3: la tienda completa se construyó con `ng build`, se recorrió en el navegador y sus 9 pruebas pasan.

Cada tema agrega una parte a la misma aplicación. Escribe cada paso en tu proyecto y guarda; al final del tema, prueba lo que dice el último paso.

## Aprende construyendo

### Tema 1: Las páginas y el menú · Avanzado · 30 min

#### Explicación

Primero el esqueleto: las páginas vacías, las rutas y un menú. Las páginas que no se ven al abrir se cargan al visitarlas (capítulo 16), así la tienda abre rápido.

#### Ejemplos

```pasos
titulo: Ejemplo 1 · Crear el proyecto y las páginas
paso: `ng new tienda` y, dentro de la carpeta, `ng g c inicio`, `ng g c productos`, `ng g c detalle`, `ng g c carrito-pagina`, `ng g c pedido` y `ng g c no-encontrada`.
paso: En `app.config.ts`: `provideRouter(routes, withComponentInputBinding())`, para leer el `:id` con `input()` (capítulo 11).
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

### Tema 2: El catálogo · Avanzado · 30 min

#### Explicación

Los productos vienen de un servidor con `httpResource` (capítulo 12). Mientras construyes, el «servidor» son archivos JSON en la carpeta `public`; después solo cambia la dirección.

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

### Tema 3: El carrito · Avanzado · 30 min

#### Explicación

El carrito lo usan el detalle, el menú y la página del carrito: va en un servicio (capítulo 10). Solo el servicio lo cambia y se guarda en el navegador para que sobreviva a recargar (capítulo 14).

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

### Tema 4: El pedido · Avanzado · 30 min

#### Explicación

Para terminar la compra se piden nombre y correo con Signal Forms (capítulo 9). El botón no deja enviar hasta que los datos estén bien; al enviar, se vacía el carrito.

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

### Tema 5: Probar y publicar · Avanzado · 30 min

#### Explicación

Antes de publicar: pruebas que revisan lo importante (capítulo 15) y `ng build` (capítulo 17). Aquí aparece un error real: la prueba que trae `ng new` deja de pasar cuando la aplicación crece.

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
paso: Sube `dist/tienda/browser` al servidor con el respaldo a `index.html` (capítulo 17) y recarga en `/productos/1`: debe abrir.
```
