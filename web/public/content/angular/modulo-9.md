# Módulo 9: Gestión de estado

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Gestión de estado**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Store propio con signals**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Gestión de estado**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Angular organiza la aplicación mediante un árbol de componentes *standalone*, **inyección de dependencias jerárquica** y reactividad explícita basada en **Signals** y RxJS. La detección de cambios actualiza el DOM de forma granular cuando cambian las señales leídas en la plantilla, evitando ciclos innecesarios si mantienes el estado predecible e inmutable. En este módulo aplicas exactamente ese principio al trabajar con **Gestión de estado**.

**Ficha conceptual (las 5 preguntas clave para Gestión de estado):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Gestión de estado** dentro de `angular`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Gestión de estado** en proyectos de angular. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `angular`. |
| **Por qué se aplica aquí** | Porque dominar **Gestión de estado** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Gestión de estado**. |


### Tema 1: Store propio con signals · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- encapsular estado compartido en un servicio singleton con `signal()` privado y proyecciones de solo lectura mediante `.asReadonly()`;
- derivar totales o vistas calculadas sin duplicar estado usando `computed()`;
- verificar con `TestBed` tanto la identidad singleton del store como su encapsulación real en tiempo de ejecución.

**Problema real:** Dos componentes hermanos (el catálogo y la barra superior del carrito) mantienen sus propios arreglos locales o exponen un `BehaviorSubject` público al que cualquiera llama `.next(...)` sin validación. Cuando cambia el precio o se elimina un ítem, el contador de la barra queda desincronizado respecto al resumen de compra.

**Modelo mental:** Un store con signals es una caja fuerte con ventanilla de vidrio transparente: cualquier componente inyecta el mismo servicio raíz (`providedIn: 'root'`), lee al instante la vista de solo lectura (`lista = this.items.asReadonly()`) y el estado derivado (`total = computed(...)`), pero nadie desde fuera puede meter la mano para reescribir el contenido directamente porque la única puerta de escritura son métodos explícitos (`agregar()`, `quitar()`).

#### Conceptos clave
- **asReadonly():** Método de `WritableSignal<T>` que devuelve una vista `Signal<T>` desprovista de los métodos mutadores `.set()` y `.update()` tanto en tipos como en el objeto en tiempo de ejecución.
- **computed():** Primitiva reactiva de `@angular/core` que define un signal derivado memorizado y perezoso, recalculado automáticamente solo cuando alguno de los signals leídos dentro de su función cambia.

#### CÓMO FUNCIONA

Al registrar `CarritoStore` con `@Injectable({ providedIn: 'root' })`, Angular entrega la misma instancia en toda la aplicación. Como `lista` nace de `this.items.asReadonly()`, las propiedades `.set` y `.update` literalmente no existen sobre `store.lista` en JavaScript (`undefined`), garantizando una frontera de escritura inquebrantable incluso en tiempo de ejecución.

#### LA IDEA EN UNA FRASE
**Al finalizar podrás confirmar, con TestBed real, dos garantías concretas de un store de signals: que es un singleton compartido (dos inyecciones ven el mismo estado) y que su encapsulación es real en tiempo de ejecución (no solo una restricción de tipos de TypeScript que desaparece al compilar).**

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Problema real:** En una aplicación empresarial con decenas de pantallas y múltiples equipos, un servicio mutable permite que cinco componentes modifiquen el carrito desde puntos dispersos. Ante un bug de precios inconsistentes, nadie puede reconstruir qué evento ocurrió primero ni en qué orden se alteró el objeto original.

**Modelo mental:** NgRx separa en tres piezas estrictas el «qué pasó», el «cómo cambia la foto» y el «cómo se lee»: una `Action` es un registro inmutable de intención (`[Carrito] Agregar`), el `Reducer` es una función pura que recibe la foto actual + la acción y devuelve una foto nueva sin rayar la anterior, y el `Selector` es una lupa memorizada que calcula datos derivados solo cuando cambia la porción de estado que observa.

#### Conceptos clave
- **Action (`createAction`):** Objeto plano tipado con una propiedad discriminante `type` (y carga útil opcional mediante `props<T>()`) que describe un evento ocurrido en la aplicación sin contener lógica de transición.
- **Reducer puro (`createReducer`):** Función determinista `(estadoActual, accion) => nuevoEstado` que nunca realiza efectos secundarios ni muta el objeto `estadoActual` recibido.
- **Selector (`createSelector`):** Función pura memorizada que extrae una porción del store global y deriva un resultado cacheado por igualdad referencial de sus entradas.

#### CÓMO FUNCIONA

Al despachar `agregarItem({ item })`, el store invoca `carritoReducer(estadoOriginal, action)`. Gracias al operador spread (`{ ...estado, items: [...estado.items, item] }`), `estadoNuevo !== estadoOriginal` y `estadoOriginal.items` permanece intacto, permitiendo que `selectTotal` recalcule exactamente cuando la referencia de `carrito` cambia y habilitando trazabilidad temporal (*time-travel debugging*).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Problema real:** Un equipo adopta NgRx globalmente para toda la aplicación, incluso para almacenar un booleano de modal abierto o los filtros locales de una tabla sencilla. Cada pequeño cambio obliga a tocar cuatro archivos distintos, ralentizando entregas sin aprovechar ni DevTools ni orquestación compleja.

**Modelo mental:** Un store con signals y NgRx no compiten en capacidad de cálculo sino en nivel de formalidad y trazabilidad. Para la mayoría de features con estado local o compartido moderado, un store con signals logra el mismo estado derivado en una fracción de líneas; NgRx cobra sentido cuando varios equipos comparten un grafo de estado complejo que exige auditoría exacta de cada acción, historial inspeccionable (*time-travel*) o coordinación declarativa de efectos asíncronos cruzados.

#### Conceptos clave
- **Ceremonia arquitectónica:** Cantidad de código estructural y archivos intermedios (acciones, reducers, selectores, efectos) requeridos por un patrón para expresar una transición de estado.
- **Estado local de feature vs Estado global coordinado:** Distinción entre estado acotado a un flujo de pantalla o servicio puntual y estado transversal compartido por múltiples dominios que reaccionan a los mismos eventos de negocio.

#### CÓMO FUNCIONA

La prueba `comparacion-store.spec.ts` ejecuta exactamente la misma secuencia de dos inserciones (`10` y `5`) sobre `CarritoStore` y sobre `carritoReducer`, verificando que `store.total()` y `selectTotal({ carrito: estadoNgrx })` convergen en `15`. Demostrada la equivalencia funcional, la decisión pasa a depender exclusivamente de la necesidad de trazabilidad, tamaño del equipo y complejidad asíncrona.

#### LA IDEA EN UNA FRASE
**Al finalizar podrás confirmar, en código, que un store de signals (Tema 1) y un reducer de NgRx equivalente (Tema 2) alcanzan exactamente el mismo estado final ante la misma secuencia de operaciones — la base concreta para decidir cuál ceremonia realmente se justifica en cada caso.**

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Trampa común:** Volcar estado efímero de formularios o controles visuales (como el texto en progreso de un filtro o si un acordeón está abierto) dentro de un store NgRx global en lugar de dejarlo en signals locales del componente o un servicio acotado a la ruta.

#### Ejercicio verificable 3
Básico. En la última línea de `comparacion-store.spec.ts` (`expect(store.____()).toBe(selectTotal({ carrito: estadoNgrx }))`), ¿qué señal derivada de `CarritoStore` invocas para comparar su resultado (`15`) con el de `selectTotal`?

<details>
<summary>Ver solución comentada</summary>

`store.total()` es el `computed()` de `CarritoStore` equivalente al selector `selectTotal` de NgRx: ambos suman los precios de los ítems agregados y devuelven `15`.

</details>

**Respuesta esperada:** total

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Store propio con signals**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Gestión de estado** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
En una plantilla `@for (item of items; track $index)` eliminas el primer elemento y el estado interno de los hijos queda desfasado. ¿Por qué debes usar `track item.id` en lugar de `$index`?

#### Procedimiento recomendado antes de programar (Gestión de estado)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Gestión de estado** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Gestión de estado** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En interfaces reactivas modernas, el flujo de datos unidireccional actualiza el DOM solo cuando cambia el estado (signals/hooks/observables), evitando mutaciones directas y fugas de memoria al cancelar suscripciones en el desmontaje.
- **Paso 1 · Desarrollo paso a paso:** 1. Verifica tu carpeta actual con `pwd` y confirma que estás dentro de tu carpeta viva del curso.
2. Ejecuta el ejemplo base sin errores y cambia un valor concreto (por ejemplo, un texto, número o estado inicial).
3. Vuelve a ejecutar y verifica que la salida o la vista previa refleja exactamente el cambio esperado.
- **Comprobación:** Comprueba en el navegador o test de componente que el estado inicial, las transiciones y la limpieza de efectos funcionen sin errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Gestión de estado** para evitar fallos silenciosos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Gestión de estado** para evitar fallos silenciosos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En Angular moderno, los componentes *standalone* usan Signals (`signal`, `computed`, `effect`) o RxJS con flujo unidireccional, inyección de dependencias mediante `inject()` y detección de cambios granular sin mutaciones ocultas.
- **Paso 1 · Desarrollo paso a paso:** 1. Identifica qué entrada puede romper el comportamiento normal (cadena vacía, `null`, `undefined` o número negativo).
2. Agrega una guarda explícita al inicio de la función o componente que devuelva un mensaje o estado seguro.
3. Prueba tanto el caso válido como el caso inválido y confirma que ninguno lanza una excepción sin controlar.
- **Comprobación:** Ejecuta `ng test` / prueba unitaria verificando que las señales actualicen la vista y no queden suscripciones abiertas.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Extiende la solución de **Gestión de estado** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Extiende la solución de **Gestión de estado** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Extrae la transformación de datos a una función pura sin dependencias del DOM.
2. Invoca esa función tanto desde la interfaz como desde un archivo de verificación rápida o prueba unitaria.
3. Confirma con entrada válida y entrada límite que el resultado coincide con lo esperado.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 8](/curso/angular/8) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 10](/curso/angular/10).
