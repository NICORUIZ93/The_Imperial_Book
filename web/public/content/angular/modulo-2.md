# Módulo 2: Signals — el nuevo modelo de reactividad

Cada tema verifica su garantía con espías reales contando invocaciones: memoización real de `computed()`, detección real de mutación in-place vs referencia nueva, los puentes oficiales `toSignal`/`toObservable`, y la precisión real del grafo de dependencias que hace viable eliminar Zone.js.

> **De dónde venimos:** En el [Módulo 1: Componentes](/curso/angular/1) cerraste *Práctica verificable de Componentes*. Continúas trabajando dentro de tu misma carpeta viva `~/labs/angular/aurora-angular` (proyecto **Centro de control logístico Tienda Aurora (aurora-angular)**) para dar el siguiente paso lógico: **Signals — el nuevo modelo de reactividad**. Si abres una nueva terminal, sitúate primero con `cd ~/labs/angular/aurora-angular`.

## Aprende construyendo

### Tema 1: signal(), computed() y effect() · Básico · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- crear estado reactivo granular con `signal()`, derivar valores con `computed()` y ejecutar efectos secundarios con `effect()`;
- comprobar con un espía real (`vi.fn()`) que `computed()` memoiza sus resultados y solo recalcula cuando cambia una dependencia leída;
- evitar bucles infinitos o trabajo redundante diferenciando derivación pura (`computed`) de efectos secundarios (`effect`).

> **Problema real:** Un componente expone un getter `get costoEnvio()` en TypeScript; cada clic, scroll o evento del navegador obliga a Angular a reejecutar la función una y otra vez aunque la cantidad de paquetes no haya cambiado, desperdiciando CPU y acoplando cálculos pesados al ciclo de detección de cambios.

> **Modelo mental:** `signal` es una celda reactiva que notifica sus cambios; `computed` es una fórmula de hoja de cálculo que recuerda su último resultado y solo se recalcula bajo demanda cuando alguna celda leída cambió; `effect` es un observador terminal que reacciona para sincronizar el mundo exterior (logs, `localStorage`, DOM), nunca para derivar otro estado.

#### Glosario del tema

**`signal<T>(valorInicial)`**
- **Definición técnica:** Primitiva reactiva de `@angular/core` que envuelve un valor en un contenedor observable síncrono notificable mediante `.set()` o `.update()`.
- **En palabras sencillas:** Una caja con memoria que avisa automáticamente a quienes la leen cada vez que reemplazas su contenido.
- **Ejemplo:** `const paquetes = signal(3); paquetes.update(n => n + 1);`.
- **Error típico:** Intentar leer el valor escribiendo `paquetes` sin paréntesis en expresiones o plantillas, obteniendo la referencia a la función señal en lugar del número.

**`computed(() => ...)`**
- **Definición técnica:** Señal derivada de solo lectura que rastrea dinámicamente las señales invocadas durante su ejecución y memoiza el resultado con evaluación perezosa (*lazy*).
- **En palabras sencillas:** Un cálculo automático inteligente que guarda su respuesta en caché y no vuelve a trabajar hasta que cambie alguno de los datos que usó.
- **Ejemplo:** `const costoEnvio = computed(() => paquetes() * 5);`.
- **Error típico:** Provocar efectos secundarios (peticiones HTTP o `.set()` de otra señal) dentro de `computed()`, rompiendo su pureza determinista.

**`effect(() => ...)`**
- **Definición técnica:** Primitiva que programa una operación secundaria cada vez que cambia alguna señal leída dentro de su callback, vinculada automáticamente a un contexto de inyección para su limpieza.
- **En palabras sencillas:** Un disparador automático para tareas externas (como guardar en `localStorage` o registrar logs) cuando cambia una señal.
- **Ejemplo:** `effect(() => console.log('contador cambió a', contador()));`.
- **Error típico:** Usar `effect()` para copiar o transformar el valor de una señal en otra señal cuando debería usarse `computed()` o `linkedSignal()`.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
  S["signal(0)"] -->|"set/update"| S
  S -->|"leido dentro de"| C["computed: contador*2 (memoizado)"]
  S -->|"leido dentro de"| E["effect: efecto secundario"]
```

1. **Fuente reactiva mutable (`signal(0)`):** El signal guarda el valor actual y acepta cambios explícitos mediante `.set(5)` o `.update(v => v + 1)`, notificando automáticamente a sus consumidores.
2. **Derivación memoizada (`computed`):** Al leer `contador()` dentro de `computed(() => contador() * 2)`, Angular registra la dependencia y cachea el resultado; el cálculo solo se repite si `contador` cambia y alguien vuelve a leer `doble()`.
3. **Efectos secundarios controlados (`effect`):** `effect()` también rastrea automáticamente los signals leídos en su cuerpo para ejecutar tareas externas (logs, sincronización con almacenamiento o DOM) después de que el estado cambie.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Centro de control logístico Tienda Aurora (aurora-angular)** · Carpeta viva `~/labs/angular/aurora-angular` · Estado previo: continúas sobre tu carpeta viva `~/labs/angular/aurora-angular` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```ts
const contador = signal(0);
const doble = computed(() => contador() * 2); // memoizado, solo recalcula si contador cambia
contador.set(5);
contador.update(v => v + 1);
effect(() => console.log('contador cambió a', contador())); // efecto secundario reactivo
```

```bash
mkdir demo-signals
cd demo-signals
npx -y @angular/cli@22 new . --standalone --style=css --routing=false --skip-git --defaults
```

```ts
// src/app/estado-pedido.ts
import { signal, computed } from '@angular/core';

export function crearEstadoPedido() {
  const paquetes = signal(3);
  const costoEnvio = computed(() => paquetes() * 5); // memoizado: solo recalcula si paquetes cambia
  return { paquetes, costoEnvio };
}
```

```ts
// src/app/estado-pedido.spec.ts
import { signal, computed } from '@angular/core';

describe('computed() memoiza realmente (conteo exacto de invocaciones)', () => {
  it('leer un computed multiples veces sin cambios NO recalcula', () => {
    const calculo = vi.fn((v: number) => v * 5);
    const paquetes = signal(3);
    const costoEnvio = computed(() => calculo(paquetes()));

    costoEnvio();
    costoEnvio();
    costoEnvio();

    expect(calculo).toHaveBeenCalledTimes(1); // memoizado: una sola invocacion real pese a 3 lecturas
  });

  it('cambiar la dependencia recalcula exactamente una vez por cambio', () => {
    const calculo = vi.fn((v: number) => v * 5);
    const paquetes = signal(3);
    const costoEnvio = computed(() => calculo(paquetes()));

    costoEnvio();
    paquetes.set(4);
    costoEnvio();
    paquetes.set(5);
    costoEnvio();

    expect(calculo).toHaveBeenCalledTimes(3); // 1 inicial + 2 cambios reales
  });
});
```

```bash
npx ng test --watch=false --include src/app/estado-pedido.spec.ts
```

> **Trampa común:** Leer una señal después de un `return` condicional o dentro de un `setTimeout`: `computed()` y `effect()` solo rastrean señales leídas síncronamente durante la ejecución del callback; si una rama `if` no se ejecutó en esa pasada, sus señales no quedan suscritas hasta que esa rama vuelva a correr.

#### Ejercicio verificable 1
Básico. Si defines `const costoEnvio = computed(() => calculo(paquetes()))`, lees `costoEnvio()` tres veces seguidas sin llamar a `paquetes.set(...)`, y luego actualizas `paquetes.set(4)` y vuelves a leer `costoEnvio()`, ¿cuántas veces en total se habrá ejecutado la función `calculo`?

<details>
<summary>Ver solución comentada</summary>

`2` veces: la primera lectura evalúa y cachea el resultado inicial (`paquetes() === 3`), las dos lecturas siguientes devuelven el valor memoizado sin invocar `calculo`, y la lectura posterior a `paquetes.set(4)` recalcula una segunda vez.

</details>

**Respuesta esperada:** 2

</details>

### Tema 2: Mutación frente a actualización inmutable · Básico · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- explicar por qué Angular compara valores de señales por referencia (`Object.is` por defecto) y no mediante inspección profunda de arrays u objetos;
- demostrar con un espía real que mutar un array con `.push()` dentro de un `signal` no invalida `computed()`, mientras `.update(l => [...l, nuevo])` sí dispara la reactividad;
- aplicar patrones de actualización inmutable para arrays y objetos almacenados en señales.

> **Problema real:** Un servicio guarda la lista del carrito en `signal<Item[]>([])` y añade productos con `this.carrito().push(item)`. Aunque los datos ya están en el array en memoria, el contador del header y el total del pedido no se actualizan en pantalla hasta que ocurre otra interacción no relacionada.

> **Modelo mental:** Un `signal` vigila la etiqueta de la caja (la referencia en memoria), no abre la caja para revisar cada tornillo dentro: si metes un objeto nuevo con `.push()` en el mismo array, la dirección de memoria sigue siendo idéntica y Angular asume que nada cambió; para avisar al grafo reactivo debes entregar una copia nueva con `.update(...)`.

#### Glosario del tema

**Igualdad por referencia (`Object.is`)**
- **Definición técnica:** Criterio de comparación por defecto de `signal()` para decidir si el nuevo valor asignado difiere del anterior y debe propagar notificaciones a consumidores (`computed`, `effect`, plantillas).
- **En palabras sencillas:** La regla por la que Angular considera que dos arrays u objetos son "iguales" si ocupan la misma dirección en memoria, aunque hayas cambiado sus elementos por dentro.
- **Ejemplo:** `paquetes.set(paquetes())` o `paquetes().push(x)` conservan la misma referencia y producen `0` notificaciones.
- **Error típico:** Mutar una propiedad anidada como `usuario().nombre = 'Ana'` esperando que `computed` o la vista `OnPush` reaccionen al cambio.

**Actualización inmutable con `.update()`**
- **Definición técnica:** Método de `WritableSignal<T>` que recibe el valor actual y retorna una nueva instancia (mediante spread `[...lista, item]`, `.map()`, `.filter()` o `{ ...obj, prop }`), garantizando una nueva referencia en memoria.
- **En palabras sencillas:** Crear una versión nueva del array o del objeto con el cambio aplicado en vez de tachar el original.
- **Ejemplo:** `paquetes.update((lista) => [...lista, { id: 1, peso: 2 }]);`.
- **Error típico:** Hacer `paquetes.update(lista => { lista.push(x); return lista; })`, lo cual sigue devolviendo exactamente la misma referencia mutada y tampoco notifica el cambio.

#### REGLA PRÁCTICA
Un signal detecta cambio por referencia, no por contenido: si llamas a un método que muta el array en el mismo lugar (`push`, `splice`, `sort` in-place), la referencia no cambió y nadie se entera. Siempre reemplaza con una copia nueva (`update(lista => [...lista, x])`) cuando el valor sea un array u objeto dentro de un signal.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Centro de control logístico Tienda Aurora (aurora-angular)** · Carpeta viva `~/labs/angular/aurora-angular` · Estado previo: continúas sobre tu carpeta viva `~/labs/angular/aurora-angular` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```
┌── tareas().push(x) ────────┐   MISMA referencia de array
└──────────────────────────────┘   → Angular NO detecta cambio (0 notificaciones)
┌── tareas.update(l => [...l, x]) ┐   NUEVA referencia de array
└──────────────────────────────────┘   → Angular SI detecta cambio (notifica)
```

```ts
const tareas = signal<Tarea[]>([]);
// MAL: mutar in-place no notifica a Angular del cambio
tareas().push(nuevaTarea);
// BIEN: nueva referencia, Angular detecta el cambio
tareas.update(lista => [...lista, nuevaTarea]);
```

```bash
mkdir -p src/app
```

```ts
// src/app/lista-paquetes.ts
import { signal, computed } from '@angular/core';

export interface Paquete { id: number; peso: number; }

export function crearListaPaquetes() {
  const paquetes = signal<Paquete[]>([]);
  const cantidad = computed(() => paquetes().length);
  return { paquetes, cantidad };
}
```

```ts
// src/app/lista-paquetes.spec.ts
import { signal, computed } from '@angular/core';
import type { Paquete } from './lista-paquetes';

describe('Mutacion in-place vs actualizacion inmutable (conteo real)', () => {
  it('mutar con push() NO notifica: el computed sigue devolviendo el valor viejo', () => {
    const calculo = vi.fn((lista: Paquete[]) => lista.length);
    const paquetes = signal<Paquete[]>([]);
    const cantidad = computed(() => calculo(paquetes()));

    cantidad(); // primera lectura: 1 invocacion real

    paquetes().push({ id: 1, peso: 2 }); // MUTACION in-place, misma referencia
    const valorTrasMutacion = cantidad();

    expect(calculo).toHaveBeenCalledTimes(1); // NINGUNA invocacion adicional: Angular no detecto cambio
    expect(valorTrasMutacion).toBe(0); // el computed sigue "viendo" la lista vacia original
  });

  it('update() con nueva referencia SI notifica: el computed refleja el cambio real', () => {
    const calculo = vi.fn((lista: Paquete[]) => lista.length);
    const paquetes = signal<Paquete[]>([]);
    const cantidad = computed(() => calculo(paquetes()));

    cantidad();

    paquetes.update((lista) => [...lista, { id: 1, peso: 2 }]); // NUEVA referencia
    const valorTrasUpdate = cantidad();

    expect(calculo).toHaveBeenCalledTimes(2); // 1 inicial + 1 recalculo real por el cambio de referencia
    expect(valorTrasUpdate).toBe(1);
  });
});
```

```bash
npx ng test --watch=false --include src/app/lista-paquetes.spec.ts
```

> **Trampa común:** Escribir `paquetes.update(lista => { lista.sort(...); return lista; })`: `.sort()`, `.reverse()` y `.splice()` mutan el array original y devuelven la misma referencia; usa métodos no mutables como `.toSorted()`, `[...lista].sort(...)` o `.filter(...)` para generar una nueva referencia.

#### Ejercicio verificable 2
Básico. Si `paquetes` es un `signal<Paquete[]>([])` y `cantidad = computed(() => paquetes().length)`, ¿qué método debes usar para agregar un paquete de modo que `cantidad()` recalcule y refleje `1` en lugar de quedarse en `0`?

<details>
<summary>Ver solución comentada</summary>

`paquetes.update((lista) => [...lista, nuevoPaquete])` (o `paquetes.set([...paquetes(), nuevoPaquete])`). Crear una copia nueva del array cambia la referencia detectada por `Object.is` e invalida `cantidad`, mientras `paquetes().push(...)` muta in-place sin cambiar la referencia.

</details>

**Respuesta esperada:** paquetes.update((lista) => [...lista, nuevoPaquete])

</details>

### Tema 3: Signals frente a Observables · Básico · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- decidir cuándo modelar estado como `signal` (estado síncrono actual) frente a `Observable` (flujos temporales con operadores RxJS);
- convertir un `Observable` en señal de solo lectura con `toSignal()` eliminando suscripciones manuales y fugas de memoria;
- exponer una señal como flujo RxJS con `toObservable()` y respetar la exigencia de contexto de inyección mediante `runInInjectionContext`.

> **Problema real:** Un buscador en tiempo real mezcla `BehaviorSubject`, suscripciones manuales en `ngOnInit` sin `takeUntilDestroyed()`, y variables booleanas duplicadas para reflejar el último resultado, provocando peticiones superpuestas y fugas de memoria al cambiar de ruta.

> **Modelo mental:** Los `Signals` representan "qué valor hay ahora" de forma síncrona y sin estado de suscripción; los `Observables` representan "una secuencia de eventos en el tiempo" con cancelación y operadores (`debounceTime`, `switchMap`). `toSignal()` y `toObservable()` son los adaptadores oficiales entre ambos mundos.

#### Glosario del tema

**`toSignal(observable$, options)`**
- **Definición técnica:** Función de `@angular/core/rxjs-interop` que se suscribe automáticamente a un `Observable`, expone su último valor emitido como un `Signal<T>` síncrono y cancela la suscripción cuando se destruye el `DestroyRef` del contexto de inyección.
- **En palabras sencillas:** El puente que convierte un flujo RxJS en una señal lista para leer en cualquier plantilla o `computed()` sin hacer `.subscribe()` manual.
- **Ejemplo:** `const resultadosSignal = toSignal(resultados$, { initialValue: [] });`.
- **Error típico:** Llamar a `toSignal()` sobre un `Observable` asíncrono sin `{ initialValue: ... }` ni `{ requireSync: true }`, obteniendo tipo `T | undefined` y posibles lecturas `undefined` antes de la primera emisión.

**`toObservable(signal)`**
- **Definición técnica:** Función de `@angular/core/rxjs-interop` que crea un `Observable<T>` respaldado por un `effect()` interno, emitiendo cada vez que la señal cambia de valor tras estabilizarse.
- **En palabras sencillas:** El adaptador que convierte una señal en un stream RxJS para poder encadenarle `debounceTime` o `switchMap`.
- **Ejemplo:** `toObservable(textoBusqueda).pipe(debounceTime(300), switchMap(...))`.
- **Error típico:** Esperar que `toObservable()` emita síncronamente cada asignación intermedia si llamas `.set('a')` y `.set('b')` en el mismo bloque síncrono; al basarse en `effect()`, solo emite el último valor estabilizado (`'b'`).

**`runInInjectionContext`**
- **Definición técnica:** Utilidad de `@angular/core` que ejecuta una función otorgándole acceso temporal al `Injector` suministrado cuando se invoca fuera de un constructor o inicializador de campo.
- **En palabras sencillas:** El permiso temporal para usar `toSignal()`, `toObservable()` o `inject()` dentro de métodos llamados después de construir la clase.
- **Ejemplo:** `runInInjectionContext(this.injector, () => toSignal(this.estado$, { initialValue: 'desconectado' }));`.
- **Error típico:** Invocar `toSignal()` dentro de un método normal sin `Injector` ni `runInInjectionContext`, provocando el error `NG0203`.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
  O["Observable$ (RxJS)"] -->|"toSignal()"| S["signal de solo lectura"]
  S2["signal"] -->|"toObservable()"| O2["Observable$ (RxJS)"]
```

1. **De flujo asíncrono a valor síncrono (`toSignal()`):** Convierte un `Observable$` de RxJS en un `Signal` de solo lectura, gestionando automáticamente la suscripción y la desuscripción cuando se destruye el contexto de inyección.
2. **De estado reactivo a flujo temporal (`toObservable()`):** Expone un `Signal` como `Observable$` para poder encadenar operadores temporales de RxJS como `debounceTime(300)` y `switchMap` (por ejemplo, cancelando búsquedas HTTP obsoletas).
3. **Criterio de convivencia:** Usa signals para estado síncrono de pantalla y Observables para secuencias de eventos en el tiempo, cruzando entre ambos únicamente mediante estos dos puentes oficiales.

#### REGLA PRÁCTICA
Usa un signal para estado síncrono simple que se lee directamente; usa un Observable/RxJS cuando necesites componer tiempo (`debounceTime`, `switchMap`, cancelación). No elijas uno "por estilo": `toSignal()`/`toObservable()` son los puentes oficiales para cruzar entre ambos sin reescribir la lógica existente.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Centro de control logístico Tienda Aurora (aurora-angular)** · Carpeta viva `~/labs/angular/aurora-angular` · Estado previo: continúas sobre tu carpeta viva `~/labs/angular/aurora-angular` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```ts
// Signal: estado síncrono simple, leído directamente
const seleccionado = signal<Tarea | null>(null);

// RxJS: flujo asíncrono con composición temporal (debounce, cancelación)
busqueda$.pipe(debounceTime(300), switchMap(texto => api.buscar(texto)));

// Puentes bidireccionales:
const resultadosSignal = toSignal(resultados$, { initialValue: [] });
const observableDeVuelta = toObservable(unSignal);
```

```bash
mkdir -p src/app
```

```ts
// src/app/estado-conexion.ts
import { Injectable, Injector, runInInjectionContext } from '@angular/core';
import { toSignal, toObservable } from '@angular/core/rxjs-interop';
import { BehaviorSubject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class EstadoConexion {
  private estado$ = new BehaviorSubject<'conectado' | 'desconectado'>('desconectado');

  constructor(private injector: Injector) {}

  crearSignalDeConexion() {
    return runInInjectionContext(this.injector, () =>
      toSignal(this.estado$, { initialValue: 'desconectado' as const })
    );
  }

  marcarConectado() {
    this.estado$.next('conectado');
  }
}
```

```ts
// src/app/estado-conexion.spec.ts
import { TestBed } from '@angular/core/testing';
import { EstadoConexion } from './estado-conexion';

describe('toSignal() real puentea un Observable hacia lectura sincrona', () => {
  it('el signal refleja el valor mas reciente del Observable, leido como funcion', () => {
    TestBed.configureTestingModule({});
    const servicio = TestBed.inject(EstadoConexion);

    const estadoSignal = servicio.crearSignalDeConexion();
    expect(estadoSignal()).toBe('desconectado'); // valor inicial, leido sincronamente

    servicio.marcarConectado(); // emite un nuevo valor por el Observable real

    expect(estadoSignal()).toBe('conectado'); // el signal REFLEJA la nueva emision, sin suscripcion manual
  });
});
```

```bash
npx ng test --watch=false
```

> **Trampa común:** Llamar a `toSignal(miObservable$)` dentro de un método que se ejecuta repetidas veces (como un clic o `ngOnChanges`) sin conservar la instancia: cada invocación crea una nueva suscripción ligada al ciclo de vida del componente padre en vez de reutilizar una sola señal declarativa como campo de clase.

#### Ejercicio verificable 3
Básico. ¿Qué función de `@angular/core/rxjs-interop` convierte un `Observable` en una señal de solo lectura manejando automáticamente la suscripción y la desuscripción al destruir el contexto?

<details>
<summary>Ver solución comentada</summary>

`toSignal()`. Se suscribe al `Observable` al crearse dentro de un contexto de inyección, devuelve su valor más reciente como `Signal` (usando `initialValue` si el flujo no emite síncronamente) y cancela la suscripción automáticamente mediante `DestroyRef`.

</details>

**Respuesta esperada:** toSignal()

</details>

### Tema 4: Hacia zoneless change detection · Básico · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- explicar la diferencia arquitectónica entre la detección de cambios clásica con `Zone.js` y el modelo `zoneless` guiado por señales;
- comprobar con espías reales que el grafo de dependencias de señales notifica únicamente al `effect()` o vista que leyó la señal modificada;
- identificar cómo `TestBed.tick()` / `fixture.whenStable()` permiten verificar efectos y renders sin depender de `Zone.js`.

> **Problema real:** En aplicaciones grandes con `Zone.js`, un simple `mousemove` o temporizador de análisis en segundo plano dispara recorridos de detección de cambios por árboles enteros de componentes que no tienen relación con ese evento, degradando la fluidez y añadiendo ~30 KB de polyfills globales.

> **Modelo mental:** `Zone.js` es una alarma general en todo el edificio: cada vez que cualquier puerta suena, un guardia revisa cada habitación por si acaso algo cambió. El modelo `zoneless` con señales instala un sensor en cada cable exacto: si cambia `pedido`, solo despiertan los `effect()`, `computed()` y vistas que realmente leyeron `pedido()`.

#### Glosario del tema

**Detección de cambios `Zoneless`**
- **Definición técnica:** Modo de ejecución de Angular (`provideZonelessChangeDetection()`, habilitado por defecto en proyectos nuevos modernos) que prescinde de `Zone.js` y planifica actualizaciones de vista únicamente ante notificaciones explícitas de señales, eventos de plantilla, `AsyncPipe` o `markForCheck()`.
- **En palabras sencillas:** Hacer que Angular actualice solo las partes de la pantalla que recibieron un aviso directo, sin vigilar cada `setTimeout` o evento global del navegador.
- **Ejemplo:** Cambiar `pedido.set('PED-002')` actualiza solo las vistas que leen `pedido()`.
- **Error típico:** Mutar una propiedad normal de clase (`this.titulo = 'Nuevo'`) dentro de un `setTimeout` o callback externo en una app `zoneless`, haciendo que la UI nunca se entere porque no es un `signal` ni llamó a `markForCheck()`.

**Grafo de dependencias reactivas**
- **Definición técnica:** Estructura interna dirigida de productores (`signal`, `computed`) y consumidores (`computed`, `effect`, plantillas) construida dinámicamente en cada lectura síncrona de señales.
- **En palabras sencillas:** El mapa exacto de quién depende de quién, que permite saber al instante qué trozos de código deben reejecutarse cuando cambia un dato.
- **Ejemplo:** `effect(() => alCambiarPedido(pedido()))` queda enlazado únicamente al nodo `pedido`, nunca a `filtroBusqueda`.
- **Error típico:** Suponer que cualquier cambio de señal en un servicio dispara todos los `effect()` del componente; solo se disparan los consumidores que leyeron esa señal concreta.

#### LA IDEA EN UNA FRASE
**Al finalizar podrás confirmar, con espías reales contando invocaciones sobre DOS signals independientes, que el grafo de dependencias de signals es preciso: un effect() solo se dispara por el signal específico del que depende, nunca por cambios en signals no relacionados — la base real que hace viable eliminar Zone.js.**

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Centro de control logístico Tienda Aurora (aurora-angular)** · Carpeta viva `~/labs/angular/aurora-angular` · Estado previo: continúas sobre tu carpeta viva `~/labs/angular/aurora-angular` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```
┌── Con Zone.js (historico) ─────────┐  cualquier evento/timer/peticion
│   revisa TODA la aplicacion         │  → revision de fuerza bruta
└────────────────────────────────────┘
┌── Zoneless (basado en signals) ────┐  un signal especifico cambia
│   actualiza SOLO lo que depende    │  → precision exacta
└────────────────────────────────────┘
```

```bash
mkdir -p src/app
```

```ts
// src/app/estado-independiente.ts
import { signal, effect, Injector, runInInjectionContext } from '@angular/core';

export function crearEstadosIndependientes(
  injector: Injector,
  alCambiarPedido: (pedido: string) => void,
  alCambiarFiltro: (filtro: string) => void,
) {
  const pedido = signal('PED-001');
  const filtroBusqueda = signal('');

  return runInInjectionContext(injector, () => {
    effect(() => alCambiarPedido(pedido()));
    effect(() => alCambiarFiltro(filtroBusqueda()));

    return { pedido, filtroBusqueda };
  });
}
```

```ts
// src/app/estado-independiente.spec.ts
import { TestBed } from '@angular/core/testing';
import { Injector } from '@angular/core';
import { crearEstadosIndependientes } from './estado-independiente';

describe('Precision real del grafo de dependencias de signals', () => {
  it('cambiar un signal dispara SOLO su effect dependiente, nunca el de otro signal', () => {
    TestBed.configureTestingModule({});
    const injector = TestBed.inject(Injector);
    const efectoPedido = vi.fn();
    const efectoFiltro = vi.fn();
    const { pedido } = crearEstadosIndependientes(injector, efectoPedido, efectoFiltro);

    TestBed.tick();
    efectoPedido.mockClear();
    efectoFiltro.mockClear();

    pedido.set('PED-002'); // cambia SOLO el signal pedido
    TestBed.tick();

    expect(efectoPedido).toHaveBeenCalledTimes(1); // su effect SI se disparo
    expect(efectoFiltro).toHaveBeenCalledTimes(0); // el effect NO relacionado nunca se disparo
  });
});
```

```bash
npx ng test --watch=false
```

```ts
TestBed.____();
```

> **Trampa común:** En pruebas `zoneless` o con efectos programados, olvidar llamar a `TestBed.tick()` (o `await fixture.whenStable()`) antes de hacer `expect(...)` sobre un `effect()`: los efectos en Angular se ejecutan de forma planificada (asíncrona en el ciclo de detección/flush), no de manera inmediata justo en la línea de `.set()`.

#### Ejercicio verificable 4
Básico. Si tienes dos efectos independientes, uno leyendo `pedido()` y otro leyendo `filtroBusqueda()`, y ejecutas `pedido.set('PED-002')` seguido de `TestBed.tick()`, ¿cuántas veces se dispara el efecto asociado a `filtroBusqueda`?

<details>
<summary>Ver solución comentada</summary>

`0` veces. El grafo de dependencias de Angular registra únicamente qué señales fueron leídas dentro de cada `effect()`, por lo que actualizar `pedido` solo invalida y vuelve a ejecutar el `effect` que leyó `pedido()`, dejando intacto el de `filtroBusqueda`.

</details>

**Respuesta esperada:** 0

</details>

### Tema 5: linkedSignal — estado derivado que el usuario puede sobrescribir · Básico · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- modelar estado derivado editable con `linkedSignal()` cuando un valor inicial depende de otra señal pero el usuario debe poder sobrescribirlo localmente;
- comprobar cómo un cambio en la señal fuente (`stockDisponible`) restablece automáticamente el valor derivado de `linkedSignal`;
- diferenciar cuándo elegir `computed()` (solo lectura) frente a `linkedSignal()` (escritura local + reseteo automático ante cambios de fuente).

> **Problema real:** Un selector de cantidad inicia en `1` cuando hay stock, el usuario lo cambia manualmente a `3`, y luego selecciona otro producto o almacén con `stock = 0`: si usabas `signal(1)`, la cantidad queda atrapada en `3` inválido; si usabas `computed()`, el usuario ni siquiera podía escribir `3` porque `computed` es de solo lectura.

> **Modelo mental:** `linkedSignal` es un `computed` con borrador editable: mientras la señal de origen no cambie, funciona como un `WritableSignal` normal donde el usuario puede llamar `.set()` o `.update()`; en cuanto cambia la señal de origen, la fórmula vuelve a evaluarse y reinicia el valor de manera coherente.

#### Glosario del tema

**`linkedSignal`**
- **Definición técnica:** Función de `@angular/core` que crea una `WritableSignal<T>` vinculada a una expresión fuente reactiva, recalculando y sobrescribiendo su valor cada vez que dicha fuente cambia.
- **En palabras sencillas:** Una señal que calcula su valor automático a partir de otra señal, pero deja que el usuario lo edite temporalmente mientras el origen no cambie.
- **Ejemplo:** `cantidad = linkedSignal(() => Math.min(this.stockDisponible(), 1));`.
- **Error típico:** Usar un `effect()` que hace `.set()` sobre otro `signal()` para sincronizar valores cuando cambia una selección, generando ciclos de render extra y riesgo de `ExpressionChanged` / bucles.

**Override manual en `linkedSignal`**
- **Definición técnica:** Asignación directa mediante `.set()` o `.update()` sobre la señal devuelta por `linkedSignal()`, válida hasta la siguiente invalidación de su señal fuente.
- **En palabras sencillas:** La edición temporal que hace el usuario (por ejemplo, escribir `3` en el input) antes de que cambie el producto o el stock padre.
- **Ejemplo:** `(input)="cantidad.set(+$event.target.value)"`.
- **Error típico:** Esperar que la edición manual persista cuando cambia la señal fuente; si necesitas conservar el valor previo al calcular el nuevo, debes usar la sobrecarga con `{ source, computation: (src, prev) => ... }`.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
  S["stockDisponible"] --> L["linkedSignal: Math.min(stock, 1)"]
  L -->|usuario escribe 3| O["cantidad() = 3 (override)"]
  S -->|cambia a 0| R["cantidad() se recalcula = 0"]
```

1. **Estado inicial derivado de la fuente:** `cantidad = linkedSignal(() => Math.min(this.stockDisponible(), 1))` calcula su valor inicial a partir de `stockDisponible`, igual que un `computed()`.
2. **Sobrescritura manual por el usuario:** A diferencia de `computed()`, `linkedSignal` es editable (`WritableSignal`): mientras `stockDisponible` no cambie, el usuario puede llamar `cantidad.set(3)` y conservar su elección.
3. **Reinicio automático al cambiar la fuente:** En cuanto `stockDisponible` cambia (por ejemplo a `0` al elegir otro producto), `linkedSignal` descarta el *override* anterior y recalcula la fórmula (`0`), evitando que la UI quede atrapada en una cantidad inválida.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Centro de control logístico Tienda Aurora (aurora-angular)** · Carpeta viva `~/labs/angular/aurora-angular` · Estado previo: continúas sobre tu carpeta viva `~/labs/angular/aurora-angular` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```bash
ng new ejemplo
cd ejemplo
```

```ts
cantidad = linkedSignal(() => Math.min(this.stockDisponible(), 1));
```

```bash
ng serve
```

```html
<input type="number" [value]="cantidad()" (input)="cantidad.set(+$event.target.value)">
```

```ts
cantidad = linkedSignal(____);
```

> **Trampa común:** Usar `linkedSignal(() => this.stockDisponible() > 0 ? 1 : 0)` cuando en realidad querías ajustar el valor previo del usuario al nuevo máximo (`Math.min(prev, stock)`): la forma corta con una sola función no recibe el valor anterior; para conservarlo dentro de límites usa la forma explícita `linkedSignal({ source: this.stockDisponible, computation: (stock, prev) => ... })`.

#### Ejercicio verificable 5
Básico. Si `stockDisponible` inicia en `5`, `cantidad = linkedSignal(() => Math.min(this.stockDisponible(), 1))` vale `1`, luego el usuario ejecuta `cantidad.set(3)` y finalmente `stockDisponible.set(0)`, ¿qué valor devuelve `cantidad()` tras ese último cambio?

<details>
<summary>Ver solución comentada</summary>

`0`. Al cambiar la señal fuente `stockDisponible` de `5` a `0`, `linkedSignal` invalida la sobrescritura manual (`3`) y reevalúa `Math.min(0, 1)`, actualizando `cantidad()` a `0`.

</details>

**Respuesta esperada:** 0

</details>

### Tema 6: resource() y httpResource — datos asíncronos reactivos · Básico · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- cargar datos asíncronos reactivos ligados a señales mediante `resource()` y `httpResource()`;
- leer directamente sus señales de estado integradas (`.isLoading()`, `.hasValue()`, `.value()`, `.error()`) en la plantilla sin flags booleanos manuales;
- prevenir condiciones de carrera (*race conditions*) cuando cambia `conductorId` antes de que termine la petición anterior.

> **Problema real:** Un usuario hace clic rápido en el conductor `c-1` (petición lenta de 2s) y enseguida en `c-2` (petición rápida de 200ms). Sin cancelación automática ni control de versión, la respuesta tardía de `c-1` llega al final y sobrescribe la pantalla mientras el título dice `c-2`.

> **Modelo mental:** `resource()` y `httpResource()` actúan como un `computed()` asíncrono con cancelación integrada: observan las señales leídas en `params` (o en la función URL), abortan automáticamente la petición anterior vía `AbortSignal`/cancelación HTTP cuando cambian los parámetros y exponen el estado completo de carga, éxito o error como señales nativas.

#### Glosario del tema

**`resource({ params, loader })`**
- **Definición técnica:** Primitiva reactiva de `@angular/core` que ejecuta un `loader` asíncrono cada vez que cambia el valor retornado por la función reactiva `params`, abortando ejecuciones previas en vuelo mediante `abortSignal`.
- **En palabras sencillas:** Un cargador de datos ligado a señales que vuelve a pedir la información cuando cambian tus filtros y descarta respuestas viejas.
- **Ejemplo:** `resource({ params: () => this.conductorId(), loader: ({ params, abortSignal }) => ... })`.
- **Error típico:** Mutar objetos manualmente con el resultado de `fetch` dentro de un `effect()` en lugar de usar `resource()` o `httpResource()`, exponiendo la app a condiciones de carrera y estados inconsistentes.

**`httpResource<T>(() => url)`**
- **Definición técnica:** Especialización de `resource()` en `@angular/common/http` integrada con `HttpClient` y sus interceptores registrados, que cancela la petición HTTP previa cuando la función URL cambia sus señales dependientes.
- **En palabras sencillas:** La versión de `resource()` conectada directamente a `HttpClient` para pedir endpoints JSON con solo pasar una función de URL.
- **Ejemplo:** `conductor = httpResource<Conductor>(() => `/api/conductores/${this.conductorId()}`);`.
- **Error típico:** Leer `conductor.value()` sin verificar `conductor.hasValue()` o manejar `conductor.error()`, o intentar usarlo para mutaciones `POST`/`DELETE` cuando `httpResource` está diseñado para lecturas reactivas (`GET`).

**`.hasValue()` y `.isLoading()`**
- **Definición técnica:** Señales de solo lectura del `ResourceRef` que actúan como *type guard* para saber si existe un valor válido disponible (`hasValue()`) o si hay una carga activa en curso (`isLoading()`).
- **En palabras sencillas:** Los indicadores automáticos que sustituyen a las clásicas variables booleanas `cargando = true` y `datos !== null`.
- **Ejemplo:** `@if (conductor.isLoading()) { ... } @if (conductor.hasValue()) { {{ conductor.value().nombre }} }`.
- **Error típico:** Llamar `conductor.value()` dentro de un `@if (conductor.error())` o antes de comprobar `hasValue()`: cuando el recurso está en error, leer `.value()` puede retornar `undefined` o propagar el estado según la versión.

#### LA IDEA EN UNA FRASE
**Al finalizar podrás usar resource() y su variante httpResource() (integrada con HttpClient) para traer los datos de un conductor de forma reactiva ligada a un signal conductorId, con estado de carga/error automático y sin condición de carrera cuando el id cambia antes de que la petición anterior termine.**

#### CÓMO FUNCIONA
```mermaid
sequenceDiagram
  participant U as Usuario
  participant R as resource()
  U->>R: conductorId.set('c-1')
  R->>R: fetch c-1 (lento)
  U->>R: conductorId.set('c-2')
  R->>R: fetch c-2 (rápido)
  R-->>U: value() = c-2
  Note over R: respuesta tardía de c-1 descartada
```

1. **Disparo reactivo desde signals:** Al ejecutar `conductorId.set('c-1')`, `resource()` reevalúa su función `params` y lanza la petición asíncrona para `c-1` exponiendo automáticamente `.isLoading()` y `.hasValue()`.
2. **Cancelación al cambiar la dependencia:** Si el usuario cambia rápido a `conductorId.set('c-2')` antes de que `c-1` responda, `resource()` dispara la nueva petición para `c-2` y señala la cancelación de la anterior vía `AbortSignal`.
3. **Eliminación de condiciones de carrera:** Aunque la respuesta lenta de `c-1` llegue más tarde que `c-2`, `resource()` la descarta y mantiene `value()` sincronizado exclusivamente con `c-2`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Centro de control logístico Tienda Aurora (aurora-angular)** · Carpeta viva `~/labs/angular/aurora-angular` · Estado previo: continúas sobre tu carpeta viva `~/labs/angular/aurora-angular` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```bash
ng new ejemplo
cd ejemplo
```

```ts
conductorId = signal('c-1');
conductor = resource({
  // params es una función reactiva: se reevalúa cuando conductorId cambia
  // (antes de Angular 20 esta propiedad se llamaba "request"; sigue el mismo rol)
  params: () => this.conductorId(),
  loader: ({ params }) => fetch(`/api/conductores/${params}`).then(r => r.json()),
});
```

```bash
ng serve
```

```html
@if (conductor.isLoading()) { <p>Cargando...</p> }
@if (conductor.value()) { <p>{{ conductor.value().nombre }}</p> }
```

```ts
// src/app/conductor-panel.ts
import { Component, signal } from '@angular/core';
import { httpResource } from '@angular/common/http';

interface Conductor { id: string; nombre: string; }

@Component({
  selector: 'app-conductor-panel',
  template: `
    @if (conductor.isLoading()) { <p>Cargando...</p> }
    @if (conductor.hasValue()) { <p>{{ conductor.value().nombre }}</p> }
    @if (conductor.error()) { <p>Error al cargar</p> }
  `,
})
export class ConductorPanel {
  conductorId = signal('c-1');
  // la función reactiva se re-evalúa cuando conductorId cambia; httpResource
  // cancela la petición anterior en curso antes de emitir la nueva, igual que resource()
  conductor = httpResource<Conductor>(() => `/api/conductores/${this.conductorId()}`);
}
```

> **Trampa común:** Pasar `httpResource()` para operaciones de envío/escritura (como guardar un formulario al pulsar un botón): los recursos reactivos están pensados para sincronizar lecturas declarativas ligadas al estado; para mutaciones (`POST`, `PUT`, `DELETE`) sigue usando `HttpClient` disparado por la acción del usuario.

#### Ejercicio verificable 6
Básico. Si `conductorId` cambia de `'c-1'` a `'c-2'` mientras la petición HTTP de `'c-1'` todavía está pendiente, ¿qué hace `httpResource` con la petición anterior en curso para evitar condiciones de carrera?

<details>
<summary>Ver solución comentada</summary>

Cancela automáticamente la petición anterior en curso de `'c-1'` antes de iniciar (o aceptar) la petición de `'c-2'`, garantizando que una respuesta tardía de `'c-1'` nunca sobrescriba `conductor.value()`.

</details>

**Respuesta esperada:** Cancela la petición anterior en curso

</details>

> **Hacia dónde vamos:** En el [Módulo 3: DI](/curso/angular/3) continuarás dentro de tu misma carpeta viva `~/labs/angular/aurora-angular` (sin empezar en carpetas desconectadas) para avanzar hacia **Servicios e inyección de dependencias**.
