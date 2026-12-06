# Módulo 9: Gestión de estado

> **De dónde venimos:** En el [Módulo 8: Arquitectura Standalone](/curso/angular/8) cerraste *Práctica verificable de Arquitectura Standalone*. Continúas trabajando dentro de tu misma carpeta viva `~/labs/angular/aurora-angular` (proyecto **Centro de control logístico Tienda Aurora (aurora-angular)**) para dar el siguiente paso lógico: **Gestión de estado**. Si abres una nueva terminal, sitúate primero con `cd ~/labs/angular/aurora-angular`.

## Aprende construyendo

### Tema 1: Store propio con signals · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- encapsular estado compartido en un servicio singleton con `signal()` privado y proyecciones de solo lectura mediante `.asReadonly()`;
- derivar totales o vistas calculadas sin duplicar estado usando `computed()`;
- verificar con `TestBed` tanto la identidad singleton del store como su encapsulación real en tiempo de ejecución.

> **Problema real:** Dos componentes hermanos (el catálogo y la barra superior del carrito) mantienen sus propios arreglos locales o exponen un `BehaviorSubject` público al que cualquiera llama `.next(...)` sin validación. Cuando cambia el precio o se elimina un ítem, el contador de la barra queda desincronizado respecto al resumen de compra.

> **Modelo mental:** Un store con signals es una caja fuerte con ventanilla de vidrio transparente: cualquier componente inyecta el mismo servicio raíz (`providedIn: 'root'`), lee al instante la vista de solo lectura (`lista = this.items.asReadonly()`) y el estado derivado (`total = computed(...)`), pero nadie desde fuera puede meter la mano para reescribir el contenido directamente porque la única puerta de escritura son métodos explícitos (`agregar()`, `quitar()`).

#### Glosario del tema

**asReadonly()**
- **Definición técnica:** Método de `WritableSignal<T>` que devuelve una vista `Signal<T>` desprovista de los métodos mutadores `.set()` y `.update()` tanto en tipos como en el objeto en tiempo de ejecución.
- **En palabras sencillas:** Convierte un signal editable privado en una lectura pública segura que nadie fuera del store puede modificar.
- **Ejemplo:** `private items = signal<Item[]>([]); readonly lista = this.items.asReadonly();`.
- **Error típico:** Exponer el `WritableSignal` directamente con un `readonly` de TypeScript (`readonly items = signal<Item[]>([])`): `readonly` solo impide reasignar la propiedad en compilación, pero cualquier consumidor podría llamar `store.items.set([])` en runtime.

**computed()**
- **Definición técnica:** Primitiva reactiva de `@angular/core` que define un signal derivado memorizado y perezoso, recalculado automáticamente solo cuando alguno de los signals leídos dentro de su función cambia.
- **En palabras sencillas:** Un cálculo automático (como la suma del carrito) que siempre está al día sin necesidad de mantener otro campo sincronizado manualmente.
- **Ejemplo:** `readonly total = computed(() => this.items().reduce((s, i) => s + i.precio, 0));`.
- **Error típico:** Guardar `total` en un segundo `signal(0)` y actualizarlo a mano dentro de `agregar()` y `quitar()`, arriesgándose a olvidar actualizarlo cuando se añada un nuevo método como `vaciar()`.

#### CÓMO FUNCIONA

Al registrar `CarritoStore` con `@Injectable({ providedIn: 'root' })`, Angular entrega la misma instancia en toda la aplicación. Como `lista` nace de `this.items.asReadonly()`, las propiedades `.set` y `.update` literalmente no existen sobre `store.lista` en JavaScript (`undefined`), garantizando una frontera de escritura inquebrantable incluso en tiempo de ejecución.

#### LA IDEA EN UNA FRASE
**Al finalizar podrás confirmar, con TestBed real, dos garantías concretas de un store de signals: que es un singleton compartido (dos inyecciones ven el mismo estado) y que su encapsulación es real en tiempo de ejecución (no solo una restricción de tipos de TypeScript que desaparece al compilar).**

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Centro de control logístico Tienda Aurora (aurora-angular)** · Carpeta viva `~/labs/angular/aurora-angular` · Estado previo: continúas sobre tu carpeta viva `~/labs/angular/aurora-angular` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```
┌─────────────────────────────┐
│ CarritoStore (providedIn: root) │
│  private items = signal([])     │
│  readonly lista (solo lectura)  │──▶ componente A (lee)
│  agregar()/quitar() (unica via  │──▶ componente B (lee el MISMO estado)
│  de escritura permitida)        │
└─────────────────────────────┘
```

```ts
@Injectable({ providedIn: 'root' })
export class CarritoStore {
  private items = signal<Item[]>([]);
  readonly lista = this.items.asReadonly();
  readonly total = computed(() => this.items().reduce((s, i) => s + i.precio, 0));

  agregar(item: Item) { this.items.update(l => [...l, item]); }
  quitar(id: string) { this.items.update(l => l.filter(i => i.id !== id)); }
}
```

```bash
npx -y @angular/cli@22 new demo-store --standalone --skip-git --defaults
cd demo-store
mkdir -p src/app
```

```ts
// src/app/carrito.store.ts
import { Injectable, computed, signal } from '@angular/core';

export interface Item {
  id: string;
  precio: number;
}

@Injectable({ providedIn: 'root' })
export class CarritoStore {
  private items = signal<Item[]>([]);
  readonly lista = this.items.asReadonly();
  readonly total = computed(() => this.items().reduce((s, i) => s + i.precio, 0));

  agregar(item: Item) {
    this.items.update((l) => [...l, item]);
  }

  quitar(id: string) {
    this.items.update((l) => l.filter((i) => i.id !== id));
  }
}
```

```ts
// src/app/carrito.store.spec.ts
import { TestBed } from '@angular/core/testing';
import { CarritoStore } from './carrito.store';

describe('CarritoStore es singleton y encapsula su estado en tiempo de ejecucion', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  it('dos inyecciones independientes reciben la MISMA instancia con el MISMO estado', () => {
    const storeA = TestBed.inject(CarritoStore);
    const storeB = TestBed.inject(CarritoStore);

    storeA.agregar({ id: '1', precio: 10 });

    expect(storeB.lista()).toEqual([{ id: '1', precio: 10 }]);
    expect(storeB.total()).toBe(10);
  });

  it('lista NO tiene metodo set/update en tiempo de ejecucion (encapsulacion real, no solo de tipos)', () => {
    const store = TestBed.inject(CarritoStore);

    expect((store.lista as any).set).toBeUndefined();
    expect((store.lista as any).update).toBeUndefined();
  });
});
```

```bash
npx ng test --watch=false
```

> **Trampa común:** Registrar `CarritoStore` de nuevo en el arreglo `providers: [CarritoStore]` de un componente individual crea una instancia aislada para ese subárbol y rompe el estado compartido global con el resto de la aplicación.

#### Ejercicio verificable 1
Básico. ¿Qué método debes llamar sobre un `signal` privado (`this.items`) para exponer `readonly lista` impidiendo que cualquier consumidor llame a `.set()` o `.update()` incluso en JavaScript en tiempo de ejecución?

<details>
<summary>Ver solución comentada</summary>

`this.items.asReadonly()` devuelve un `Signal` de solo lectura que carece de los métodos `.set` y `.update` en runtime, protegiendo el invariante de que solo los métodos del store muten el estado.

</details>

**Respuesta esperada:** asReadonly()

</details>

### Tema 2: NgRx — actions, reducers y selectors · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- modelar eventos de dominio explícitos con `createAction` y `props` en lugar de mutaciones directas;
- escribir un *reducer* puro con `createReducer` y `on()` que devuelva un nuevo estado inmutable sin alterar el objeto recibido;
- proyectar valores derivados memorizados mediante `createSelector` y verificar su pureza con pruebas unitarias directas.

> **Problema real:** En una aplicación empresarial con decenas de pantallas y múltiples equipos, un servicio mutable permite que cinco componentes modifiquen el carrito desde puntos dispersos. Ante un bug de precios inconsistentes, nadie puede reconstruir qué evento ocurrió primero ni en qué orden se alteró el objeto original.

> **Modelo mental:** NgRx separa en tres piezas estrictas el «qué pasó», el «cómo cambia la foto» y el «cómo se lee»: una `Action` es un registro inmutable de intención (`[Carrito] Agregar`), el `Reducer` es una función pura que recibe la foto actual + la acción y devuelve una foto nueva sin rayar la anterior, y el `Selector` es una lupa memorizada que calcula datos derivados solo cuando cambia la porción de estado que observa.

#### Glosario del tema

**Action (`createAction`)**
- **Definición técnica:** Objeto plano tipado con una propiedad discriminante `type` (y carga útil opcional mediante `props<T>()`) que describe un evento ocurrido en la aplicación sin contener lógica de transición.
- **En palabras sencillas:** Un recibo etiquetado que anuncia qué sucedió (`'[Carrito] Agregar'`) junto con los datos mínimos del evento.
- **Ejemplo:** `export const agregarItem = createAction('[Carrito] Agregar', props<{ item: Item }>());`.
- **Error típico:** Nombrar acciones genéricas como `'Actualizar'` sin prefijo de origen (`[Carrito]`), haciendo imposible rastrear qué pantalla las despachó en Redux DevTools.

**Reducer puro (`createReducer`)**
- **Definición técnica:** Función determinista `(estadoActual, accion) => nuevoEstado` que nunca realiza efectos secundarios ni muta el objeto `estadoActual` recibido.
- **En palabras sencillas:** Una función matemática que fabrica una copia actualizada del estado a partir del estado anterior y una acción, dejando intacto el original.
- **Ejemplo:** `on(agregarItem, (estado, { item }) => ({ ...estado, items: [...estado.items, item] }))`.
- **Error típico:** Hacer `estado.items.push(item); return estado;` dentro del reducer: al mutar la misma referencia, los selectors memorizados y `OnPush` no detectan cambio alguno.

**Selector (`createSelector`)**
- **Definición técnica:** Función pura memorizada que extrae una porción del store global y deriva un resultado cacheado por igualdad referencial de sus entradas.
- **En palabras sencillas:** Una consulta inteligente al estado que solo vuelve a calcularse si cambió exactamente el trozo de datos del que depende.
- **Ejemplo:** `export const selectTotal = createSelector(selectCarrito, (estado) => estado.items.reduce((s, i) => s + i.precio, 0));`.
- **Error típico:** Ejecutar cálculos costosos o filtros directamente en cada template en vez de encapsularlos en un `createSelector` memorizado.

#### CÓMO FUNCIONA

Al despachar `agregarItem({ item })`, el store invoca `carritoReducer(estadoOriginal, action)`. Gracias al operador spread (`{ ...estado, items: [...estado.items, item] }`), `estadoNuevo !== estadoOriginal` y `estadoOriginal.items` permanece intacto, permitiendo que `selectTotal` recalcule exactamente cuando la referencia de `carrito` cambia y habilitando trazabilidad temporal (*time-travel debugging*).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Centro de control logístico Tienda Aurora (aurora-angular)** · Carpeta viva `~/labs/angular/aurora-angular` · Estado previo: continúas sobre tu carpeta viva `~/labs/angular/aurora-angular` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```
┌────────┐   dispatch   ┌─────────┐   nuevo estado   ┌───────────┐
│ action  │─────────────▶│ reducer  │──────────────────▶│ selectors  │──▶ vista
│ (plana) │              │ (puro)   │                    │ (memoizados)│
└────────┘              └─────────┘                    └───────────┘
```

```ts
const agregarItem = createAction('[Carrito] Agregar', props<{ item: Item }>());

const carritoReducer = createReducer(estadoInicial,
  on(agregarItem, (estado, { item }) => ({ ...estado, items: [...estado.items, item] }))
);

const selectTotal = createSelector(selectCarrito, (estado) =>
  estado.items.reduce((s, i) => s + i.precio, 0)
);
```

```bash
npm install @ngrx/store --save
mkdir -p src/app
```

```ts
// src/app/carrito.reducer.ts
import { createAction, createReducer, createSelector, on, props } from '@ngrx/store';
import { Item } from './carrito.store';

export interface EstadoCarrito {
  items: Item[];
}

export const agregarItem = createAction('[Carrito] Agregar', props<{ item: Item }>());

const estadoInicial: EstadoCarrito = { items: [] };

export const carritoReducer = createReducer(
  estadoInicial,
  on(agregarItem, (estado, { item }) => ({ ...estado, items: [...estado.items, item] }))
);

export const selectCarrito = (estado: { carrito: EstadoCarrito }) => estado.carrito;
export const selectTotal = createSelector(selectCarrito, (estado) =>
  estado.items.reduce((s, i) => s + i.precio, 0)
);
```

```ts
// src/app/carrito.reducer.spec.ts
import { EstadoCarrito, agregarItem, carritoReducer, selectTotal } from './carrito.reducer';

describe('carritoReducer es una funcion pura que nunca muta el estado original', () => {
  it('produce un NUEVO objeto de estado sin modificar el original', () => {
    const estadoOriginal: EstadoCarrito = { items: [] };

    const estadoNuevo = carritoReducer(estadoOriginal, agregarItem({ item: { id: '1', precio: 10 } }));

    expect(estadoOriginal.items).toEqual([]);
    expect(estadoNuevo.items).toEqual([{ id: '1', precio: 10 }]);
    expect(estadoNuevo).not.toBe(estadoOriginal);
  });

  it('selectTotal calcula el total derivado del estado', () => {
    const estado = { carrito: { items: [{ id: '1', precio: 10 }, { id: '2', precio: 5 }] } };
    expect(selectTotal(estado)).toBe(15);
  });
});
```

```bash
npx ng test --watch=false
```

> **Trampa común:** Usar métodos mutadores de arreglo como `.push()`, `.splice()` o `.sort()` directamente sobre `estado.items` dentro de un bloque `on(...)` del reducer: rompe la inmutabilidad, impide que `expect(estadoNuevo).not.toBe(estadoOriginal)` se cumpla y deja congelados los `createSelector`.

#### Ejercicio verificable 2
Intermedio. En `carrito.reducer.spec.ts`, si dentro de `on(agregarItem, ...)` alguien escribiera `estado.items.push(item); return estado;` en lugar de crear copias inmutables, ¿qué aserción de la prueba unitaria fallaría primero y por qué?

<details>
<summary>Ver solución comentada</summary>

Fallaría `expect(estadoOriginal.items).toEqual([])` (porque `push` mutó el arreglo dentro de `estadoOriginal`) y también fallaría `expect(estadoNuevo).not.toBe(estadoOriginal)` (porque el reducer devolvió exactamente la misma referencia de objeto en memoria).

</details>

**Respuesta esperada:** estadoOriginal.items fue mutado y estadoNuevo es la misma referencia que estadoOriginal

</details>

### Tema 3: Cuándo NgRx justifica su complejidad · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- contrastar en código que un store de signals y un reducer NgRx equivalentes alcanzan idéntico resultado ante las mismas transacciones;
- identificar el costo de ceremonia (acciones, reducers, selectors, effects) frente a la simplicidad de un store con signals;
- decidir arquitectónicamente cuándo basta un store de signals por feature y cuándo NgRx aporta valor real.

> **Problema real:** Un equipo adopta NgRx globalmente para toda la aplicación, incluso para almacenar un booleano de modal abierto o los filtros locales de una tabla sencilla. Cada pequeño cambio obliga a tocar cuatro archivos distintos, ralentizando entregas sin aprovechar ni DevTools ni orquestación compleja.

> **Modelo mental:** Un store con signals y NgRx no compiten en capacidad de cálculo sino en nivel de formalidad y trazabilidad. Para la mayoría de features con estado local o compartido moderado, un store con signals logra el mismo estado derivado en una fracción de líneas; NgRx cobra sentido cuando varios equipos comparten un grafo de estado complejo que exige auditoría exacta de cada acción, historial inspeccionable (*time-travel*) o coordinación declarativa de efectos asíncronos cruzados.

#### Glosario del tema

**Ceremonia arquitectónica**
- **Definición técnica:** Cantidad de código estructural y archivos intermedios (acciones, reducers, selectores, efectos) requeridos por un patrón para expresar una transición de estado.
- **En palabras sencillas:** La cantidad de papeleo técnico necesario antes de ver funcionando un cambio de estado.
- **Ejemplo:** Comparar el método `store.agregar(item)` en `CarritoStore` frente a definir `agregarItem`, `carritoReducer` y `selectTotal` en NgRx.
- **Error típico:** Elegir NgRx "por si acaso la app crece algún día" cuando el equipo no necesita trazabilidad global de acciones ni efectos complejos, o viceversa: mezclar mutaciones dispersas sin patrón en una app multi-equipo masiva.

**Estado local de feature vs Estado global coordinado**
- **Definición técnica:** Distinción entre estado acotado a un flujo de pantalla o servicio puntual y estado transversal compartido por múltiples dominios que reaccionan a los mismos eventos de negocio.
- **En palabras sencillas:** Diferenciar lo que solo le importa a una pantalla (un buscador o un carrito simple) de las reglas que afectan a media aplicación a la vez (sesión, permisos, notificaciones y sincronización offline).
- **Ejemplo:** Usar `CarritoStore` con signals en una feature mediana, frente a NgRx cuando varias áreas deben escuchar `[Pedido] Confirmado` con historial auditable.
- **Error típico:** Guardar formularios temporales o flags efímeros de UI (`isMenuOpen`) dentro del store global de NgRx.

#### CÓMO FUNCIONA

La prueba `comparacion-store.spec.ts` ejecuta exactamente la misma secuencia de dos inserciones (`10` y `5`) sobre `CarritoStore` y sobre `carritoReducer`, verificando que `store.total()` y `selectTotal({ carrito: estadoNgrx })` convergen en `15`. Demostrada la equivalencia funcional, la decisión pasa a depender exclusivamente de la necesidad de trazabilidad, tamaño del equipo y complejidad asíncrona.

#### LA IDEA EN UNA FRASE
**Al finalizar podrás confirmar, en código, que un store de signals (Tema 1) y un reducer de NgRx equivalente (Tema 2) alcanzan exactamente el mismo estado final ante la misma secuencia de operaciones — la base concreta para decidir cuál ceremonia realmente se justifica en cada caso.**

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Centro de control logístico Tienda Aurora (aurora-angular)** · Carpeta viva `~/labs/angular/aurora-angular` · Estado previo: continúas sobre tu carpeta viva `~/labs/angular/aurora-angular` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```
┌────────────────┬───────────────────────────────────────────┐
│ Store de signals │ menos ceremonia, ideal para la mayoria     │
│                   │ de features                                │
├────────────────┼───────────────────────────────────────────┤
│ NgRx              │ mas ceremonia, justificado con historial   │
│                   │ inspeccionable, equipos grandes, o         │
│                   │ side-effects asincronos complejos          │
└────────────────┴───────────────────────────────────────────┘
```

```bash
mkdir -p src/app
```

```ts
// src/app/comparacion-store.spec.ts
import { TestBed } from '@angular/core/testing';
import { CarritoStore } from './carrito.store';
import { EstadoCarrito, agregarItem, carritoReducer, selectTotal } from './carrito.reducer';

describe('store de signals y NgRx alcanzan el mismo estado final ante la misma secuencia', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  it('agregar los mismos 2 items produce el mismo total en ambos enfoques', () => {
    const store = TestBed.inject(CarritoStore);
    store.agregar({ id: '1', precio: 10 });
    store.agregar({ id: '2', precio: 5 });

    let estadoNgrx: EstadoCarrito = { items: [] };
    estadoNgrx = carritoReducer(estadoNgrx, agregarItem({ item: { id: '1', precio: 10 } }));
    estadoNgrx = carritoReducer(estadoNgrx, agregarItem({ item: { id: '2', precio: 5 } }));

    expect(store.total()).toBe(selectTotal({ carrito: estadoNgrx }));
  });
});
```

```bash
npx ng test --watch=false
```

```ts
expect(store.____()).toBe(selectTotal({ carrito: estadoNgrx }));
```

> **Trampa común:** Volcar estado efímero de formularios o controles visuales (como el texto en progreso de un filtro o si un acordeón está abierto) dentro de un store NgRx global en lugar de dejarlo en signals locales del componente o un servicio acotado a la ruta.

#### Ejercicio verificable 3
Básico. En la última línea de `comparacion-store.spec.ts` (`expect(store.____()).toBe(selectTotal({ carrito: estadoNgrx }))`), ¿qué señal derivada de `CarritoStore` invocas para comparar su resultado (`15`) con el de `selectTotal`?

<details>
<summary>Ver solución comentada</summary>

`store.total()` es el `computed()` de `CarritoStore` equivalente al selector `selectTotal` de NgRx: ambos suman los precios de los ítems agregados y devuelven `15`.

</details>

**Respuesta esperada:** total

</details>

> **Hacia dónde vamos:** En el [Módulo 10: Testing](/curso/angular/10) continuarás dentro de tu misma carpeta viva `~/labs/angular/aurora-angular` (sin empezar en carpetas desconectadas) para avanzar hacia **Testing en Angular**.
