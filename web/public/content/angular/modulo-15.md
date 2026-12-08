# Módulo 15: Servicios y estado compartido

**Objetivo:** crear servicios con `@Service()` (y reconocer `@Injectable({ providedIn: 'root' })`), guardar en ellos el estado que comparten varios componentes con signals que solo el servicio puede cambiar, y hacer que ese estado sobreviva a recargar la página.

**Fuente:** documentación oficial de Angular 22 (angular.dev). Probado el 8 de diciembre de 2026 con Angular 22.3: `ng g s carrito` (crea la clase con `@Service()`), un servicio con `@Injectable({ providedIn: 'root' })`, signal privado con `asReadonly()`, `computed` con `reduce`, métodos `agregar`, `quitar` y `vaciar` usados por dos componentes, `effect()` con `localStorage` al recargar, y el error TS2339.

En cada ejemplo, el último paso tiene el código completo: escríbelo en tu aplicación (carpeta `src/app`, capítulo 0) y guarda; tu página debe verse igual.

## Aprende construyendo

### Tema 1: @Service() y ng generate service · Básico · 15 min

#### Explicación

Un **servicio** es una clase que guarda datos y funciones que varios componentes necesitan, como el carrito de la tienda. `ng generate service` (corto: `ng g s`) lo crea. En Angular 22 la clase sale con el decorador **@Service()**, que es nuevo: la registra sola en el inyector raíz, así que toda la aplicación recibe la misma copia con `inject()` (capítulo 14).

#### Ejemplos

```animacion
a15-service
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Generar dentro de una carpeta
paso: `ng g s servicios/carrito` crea `src/app/servicios/carrito.ts` y `src/app/servicios/carrito.spec.ts`.
paso: La clase se llama igual, `Carrito`; solo cambia de dónde se importa: `import { Carrito } from './servicios/carrito';`.
paso: Agrega `--dry-run` al final para ver qué crearía sin crear nada.
```

### Tema 2: @Injectable({ providedIn: 'root' }) · Básico · 10 min

#### Explicación

Antes de Angular 22, `ng g s` creaba los servicios con `@Injectable({ providedIn: 'root' })`, y así están en casi todos los proyectos que existen. `providedIn: 'root'` también registra el servicio en la raíz con una sola copia: para quien lo usa con `inject()` no hay diferencia. En código nuevo usa `@Service()`; cuando veas la forma vieja, ya sabes qué hace.

#### Ejemplos

```animacion
a15-injectable
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Cambiar de forma sin romper nada
paso: En `favoritos.ts`, reemplaza `@Injectable({ providedIn: 'root' })` por `@Service()`.
paso: En el `import`, cambia `Injectable` por `Service`.
paso: Guarda: el botón sigue sumando favoritos. El componente `Menu` no cambió ni una letra.
```

### Tema 3: Estado privado con asReadonly() · Intermedio · 20 min

#### Explicación

El **estado** es lo que la aplicación recuerda mientras se usa: el carrito, el cliente. Si cualquier componente puede cambiarlo, cuando algo sale mal nadie sabe quién fue. La regla: el signal va **privado** (`private`, solo se usa dentro de la clase) y los componentes reciben una copia de solo lectura con `asReadonly()`. Para cambiarlo, le piden al servicio.

#### Ejemplos

```animacion
a15-asreadonly
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Otro dato del estado: el cliente
paso: En `Carrito`: `private readonly _cliente = signal('');`.
paso: Debajo: `readonly cliente = this._cliente.asReadonly();`.
paso: Un método: `identificar(nombre: string) { this._cliente.set(nombre); }`.
paso: En un componente: `<button (click)="carrito.identificar('Ana')">Soy Ana</button>` y `<p>Cliente: {{ carrito.cliente() }}</p>`. Al tocarlo se ve «Cliente: Ana».
```

### Tema 4: computed() en el servicio · Básico · 15 min

#### Explicación

Lo que se calcula a partir del estado (la cantidad de productos, el total) no se guarda aparte: se declara con `computed()` dentro del servicio. Así la cuenta vive en un solo lugar, todos los componentes leen el mismo resultado y nunca queda desactualizado.

#### Ejemplos

```animacion
a15-computed
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Saber si el carrito está vacío
paso: En `Carrito`: `readonly vacio = computed(() => this._items().length === 0);`.
paso: En `Resumen`: `@if (carrito.vacio()) { <p>Tu carrito está vacío</p> }`.
paso: Al empezar se ve el mensaje; al agregar un pan de bono, desaparece.
```

### Tema 5: Métodos que cambian el estado · Intermedio · 20 min

#### Explicación

Cada cambio permitido es un método del servicio: `agregar`, `quitar`, `vaciar`. Dentro, `update()` crea la lista nueva a partir de la anterior y `set()` la reemplaza. Los componentes solo llaman esos métodos. Si mañana agregar también debe avisarle al servidor, se cambia un solo lugar.

#### Ejemplos

```animacion
a15-metodos
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Quitar un producto
paso: En `Catalogo`, otro botón: `<button (click)="carrito.quitar('Pan de bono')">Quitar pan de bono</button>`.
paso: Agrega dos panes de bono y una almojábana (`{ nombre: 'Almojábana', precio: 2200 }`): Cantidad 3, Total 7200.
paso: Toca «Quitar pan de bono»: queda Cantidad 1, Total 2200. `filter` deja los que no se llaman así, por eso se van los dos panes.
```

### Tema 6: Guardar en localStorage con effect() · Intermedio · 20 min

#### Explicación

**localStorage** es un espacio del navegador que no se borra al recargar la página; guarda solo texto. `effect()` (capítulo 10) se ejecuta cada vez que cambia un signal que lee, y sirve justo para llevar un signal a algo que no es de Angular. `JSON.stringify` convierte la lista en texto y `JSON.parse` la recupera.

#### Ejemplos

```animacion
a15-localstorage
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Ver lo guardado
paso: Agrega una almojábana y abre las herramientas del navegador (F12).
paso: En la pestaña **Application**, abre **Local Storage** y elige la dirección de tu página.
paso: La clave `carrito` tiene el texto `[{"nombre":"Almojábana","precio":2200}]`. Al vaciar el carrito, cambia a `[]`.
```

### Tema 7: El error más común: cambiar el estado desde afuera · Básico · 10 min

#### Explicación

Querer cambiar el estado desde un componente, por ejemplo `carrito.items.set([])`. Como `items` es de solo lectura, `ng build` no compila: TS2339, «la propiedad set no existe». El error es justo lo que buscabas con `asReadonly()`.

#### Ejemplos

```animacion
a15-solo-lectura
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Decidir dónde va cada dato
paso: **En el servicio:** lo que varios componentes comparten o debe sobrevivir a cambiar de página: el carrito, el cliente.
paso: **En el componente:** lo que solo le importa a él: si un menú está abierto, lo que se escribe en un campo.
paso: **Calculado con `computed`:** lo que sale de otros datos, como el total. Nunca se guarda aparte.
```
