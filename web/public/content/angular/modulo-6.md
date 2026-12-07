# Módulo 6: RxJS esencial para Angular

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **RxJS esencial para Angular**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Observable frente a Promise**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **RxJS esencial para Angular**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Angular organiza la aplicación mediante un árbol de componentes *standalone*, **inyección de dependencias jerárquica** y reactividad explícita basada en **Signals** y RxJS. La detección de cambios actualiza el DOM de forma granular cuando cambian las señales leídas en la plantilla, evitando ciclos innecesarios si mantienes el estado predecible e inmutable. En este módulo aplicas exactamente ese principio al trabajar con **RxJS esencial para Angular**.

**Ficha conceptual (las 5 preguntas clave para RxJS esencial para Angular):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **RxJS esencial para Angular** dentro de `angular`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **RxJS esencial para Angular** en proyectos de angular. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `angular`. |
| **Por qué se aplica aquí** | Porque dominar **RxJS esencial para Angular** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **RxJS esencial para Angular**. |


### Tema 1: Observable frente a Promise · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- diferenciar la ejecución perezosa de un `Observable` frente a la ejecución inmediata (*eager*) de una `Promise`;
- comprobar con espías y temporizadores simulados cómo `unsubscribe()` cancela recursos en curso y ejecuta la función de limpieza;
- elegir con criterio cuándo usar `Promise`/`async-await` y cuándo un `Observable` en Angular.

**Problema real:** Un servicio dispara un polling o una carga pesada con `new Promise(...)` al entrar a una ruta de detalle; cuando el usuario navega atrás medio segundo después, la promesa no se puede cancelar, sigue consumiendo red o temporizadores y termina escribiendo estado sobre una vista ya destruida.

**Modelo mental:** Una `Promise` es un pedido ya enviado a cocina en cuanto lo instancias: entregará un único plato y no puedes anularlo a mitad de cocción. Un `Observable` es una receta declarativa bajo demanda: no enciende la cocina hasta que alguien se sienta a la mesa (`subscribe()`), puede servir varios platos en el tiempo y, si el comensal se levanta (`unsubscribe()`), apaga el fuego de inmediato mediante su función *teardown*.

#### Conceptos clave
- **Evaluación perezosa (Lazy):** Propiedad de los `Observable` fríos por la cual la función productora pasada a `new Observable(...)` no se invoca hasta que ocurre una suscripción activa.
- **Teardown (función de limpieza):** Función opcional devuelta por el callback productor de `new Observable(subscriber => () => ...)` que RxJS ejecuta automáticamente al desuscribirse, completarse o fallar el flujo.

#### LA IDEA EN UNA FRASE
**Al finalizar podrás confirmar, con espías reales (vi.fn()) y el reloj simulado de Vitest (vi.useFakeTimers()), dos propiedades de los Observables que las Promesas nativas NO tienen: evaluación perezosa (no producen nada hasta que alguien se suscribe) y cancelación real (desuscribirse detiene efectivamente la operación en curso).**

#### REGLA PRÁCTICA
Si la operación produce un único valor y no necesitas cancelarla a medias, una Promise (o `async`/`await`) es más simple. Si necesitas cancelar una operación en curso (el usuario navega a otra pantalla, escribe una nueva búsqueda) o esperas múltiples valores en el tiempo, necesitas un Observable: una Promise ya empezó a ejecutarse en cuanto se creó y no tiene forma de detenerla.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```
┌─────────────────────────────────────────────┐
│ Promise: UN valor, NO cancelable,            │
│          se ejecuta YA al crearse            │
├─────────────────────────────────────────────┤
│ Observable: MULTIPLES valores, cancelable    │
│          (unsubscribe), perezoso             │
│          (empieza SOLO al suscribirse)       │
└─────────────────────────────────────────────┘
```

```bash
npx -y @angular/cli@22 new demo-rxjs --standalone --skip-git --defaults
cd demo-rxjs
mkdir -p src/app
```

```ts
// src/app/observable-vs-promise.ts
import { Observable } from 'rxjs';

export function crearObservableCancelable(
  alProducir: () => void,
  alLimpiar: () => void
): Observable<number> {
  return new Observable<number>((subscriber) => {
    alProducir();
    const id = setTimeout(() => subscriber.next(42), 1000);
    return () => {
      clearTimeout(id);
      alLimpiar();
    };
  });
}
```

```ts
// src/app/observable-vs-promise.spec.ts
import { crearObservableCancelable } from './observable-vs-promise';

describe('Observable es perezoso y cancelable, a diferencia de una Promise', () => {
  beforeEach(() => vi.useFakeTimers()); // reloj simulado de Vitest
  afterEach(() => vi.useRealTimers());

  it('NO ejecuta su logica productora hasta que alguien se suscribe', () => {
    const alProducir = vi.fn();
    crearObservableCancelable(alProducir, () => {});

    expect(alProducir).not.toHaveBeenCalled();
  });

  it('desuscribirse ANTES de que emita ejecuta la limpieza real y el valor nunca llega', () => {
    const alProducir = vi.fn();
    const alLimpiar = vi.fn();
    const receptor = vi.fn();

    const suscripcion = crearObservableCancelable(alProducir, alLimpiar).subscribe(receptor);
    expect(alProducir).toHaveBeenCalledTimes(1);

    suscripcion.unsubscribe();
    vi.advanceTimersByTime(1000);

    expect(alLimpiar).toHaveBeenCalledTimes(1);
    expect(receptor).not.toHaveBeenCalled();
  });
});
```

```bash
npx ng test --watch=false
```

```ts
const suscripcion = observable$.subscribe(receptor);
suscripcion.____();
```

> **Trampa común:** Llamar a `crearObservableCancelable(...)` sin guardar la `Subscription` (ni usar `takeUntilDestroyed()` / `async` / `toSignal()`), o devolver un `setTimeout` sin `clearTimeout` en la función de limpieza, impide cancelar el trabajo pendiente y deja callbacks ejecutándose después de abandonar el componente.

#### Ejercicio verificable 1
Básico. En el fragmento de cierre anterior (`suscripcion.____()`), ¿qué método de la `Subscription` debes invocar para cancelar la operación antes de que transcurran los 1000 ms y activar el bloque de limpieza?

<details>
<summary>Ver solución comentada</summary>

Al llamar `suscripcion.unsubscribe()`, RxJS ejecuta inmediatamente la función *teardown* devuelta por `new Observable(...)` (`clearTimeout(id)` y `alLimpiar()`), de modo que `subscriber.next(42)` nunca llega a dispararse aunque avance el reloj.

</details>

**Respuesta esperada:** unsubscribe

</details>

### Tema 2: Operadores clave — debounceTime, distinctUntilChanged, switchMap, combineLatest · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- encadenar `debounceTime` y `distinctUntilChanged` sobre un flujo de entrada para evitar peticiones redundantes;
- demostrar con `Subject` y temporizadores simulados cómo `switchMap` cancela el `Observable` interno previo para eliminar condiciones de carrera;
- combinar múltiples criterios reactivos independientes con `combineLatest`.

**Problema real:** Un buscador en vivo lanza una petición HTTP en cada pulsación de tecla: el usuario escribe `"ta"` (servidor lento, tarda 900 ms) y enseguida `"tarea"` (servidor rápido, tarda 150 ms). Sin cancelación de la petición previa, la respuesta de `"ta"` llega al final y sobrescribe en pantalla los resultados correctos de `"tarea"`.

**Modelo mental:** Un `pipe` de búsqueda funciona como una cadena de filtros en serie: `debounceTime` retiene el sobre hasta que el usuario deja de teclear un instante, `distinctUntilChanged` descarta sobres idénticos al último enviado, y `switchMap` reemplaza cualquier consulta anterior que siga en vuelo por la más reciente. Cuando varias fuentes independientes alimentan una misma vista (como filtro y orden), `combineLatest` mantiene la última lectura de cada una y recalcula el conjunto cuando cualquiera cambia.

#### Conceptos clave
- **switchMap:** Operador de transformación de orden superior que proyecta cada valor externo en un `Observable` interno y se desuscribe automáticamente del interno anterior si llega un nuevo valor externo antes de que complete.
- **debounceTime y distinctUntilChanged:** `debounceTime(ms)` pospone la emisión hasta que transcurre la ventana especificada sin nuevas emisiones; `distinctUntilChanged()` omite valores estrictamente iguales (`===`) al emitido inmediatamente antes.
- **combineLatest:** Función de creación que toma un arreglo o diccionario de `Observable`s y emite una tupla o mapa con el último valor de cada fuente cada vez que cualquiera de ellas emite, una vez todas han emitido al menos una vez.

#### LA IDEA EN UNA FRASE
**Al finalizar podrás confirmar, con el reloj simulado de Vitest (vi.useFakeTimers()) sobre un Subject real, que switchMap cancela efectivamente el Observable interno anterior cuando llega un nuevo valor antes de que ese interno complete — la garantía exacta que resuelve condiciones de carrera en un buscador en vivo.**

#### LA ANALOGÍA
**Conceptos clave:** transformación y combinación de flujos, cancelación automática con switchMap.

`debounceTime(300)`, aplicado sobre el flujo de cambios de valor de un input (`valueChanges`), espera 300 milisegundos de inactividad antes de dejar pasar el valor más reciente hacia el resto de la cadena de operadores, exactamente el mismo concepto de debounce estudiado en el Módulo 10 del track de JavaScript, ahora expresado como un operador componible dentro de una cadena de RxJS. `distinctUntilChanged()`, colocado inmediatamente después, filtra valores consecutivos idénticos al anterior, evitando disparar una nueva búsqueda si el usuario borra y vuelve a escribir exactamente el mismo texto sin cambio neto real en el valor.

`switchMap(texto => this.api.buscar(texto))` transforma cada valor emitido (el texto de búsqueda) en un nuevo Observable interno (la petición HTTP de búsqueda correspondiente), con una propiedad crucial: si llega un nuevo valor antes de que el Observable interno anterior haya completado, `switchMap` cancela automáticamente ese Observable interno anterior (equivalente conceptual a `AbortController` del Módulo 6 del track de JavaScript, pero gestionado automáticamente por el operador sin código manual de cancelación), garantizando que solo la respuesta correspondiente a la búsqueda más reciente se propague hacia adelante, resolviendo exactamente el mismo problema de condición de carrera de respuestas desordenadas discutido en ese módulo.

`combineLatest([filtro$, orden$])` combina el valor más reciente de múltiples Observables, re-emitiendo un nuevo valor combinado cada vez que cualquiera de las fuentes emite (no solo cuando todas emiten simultáneamente), apropiado para recalcular una lista derivada que depende de múltiples criterios independientes (un filtro y un criterio de orden, por ejemplo) que pueden cambiar de forma independiente entre sí, sin necesidad de coordinar manualmente cuándo cada uno cambió respecto al otro.

**Analogía:** `debounceTime` es como esperar a que alguien termine completamente de hablar antes de responder, en vez de interrumpir a mitad de frase; `switchMap` es como colgar inmediatamente una llamada telefónica en curso en cuanto llega una llamada más urgente y prioritaria, atendiendo siempre solo la más reciente; `combineLatest` es como un panel de control que recalcula automáticamente un valor combinado cada vez que cualquiera de sus indicadores de entrada individuales cambia.

**Diagrama — switchMap cancela el interno anterior:**

```
┌───────────┐      ┌────────────────┐
│ 'ta' llega │ ────▶│ peticion A (en │
└───────────┘      │ curso...)       │
                    └────────────────┘
                          │ CANCELADA
                          ▼
┌───────────┐      ┌────────────────┐
│'tarea' llega│────▶│ peticion B      │───▶ solo B se propaga
└───────────┘      └────────────────┘
```

**Código del ejemplo:**

```ts
resultados = toSignal(
  this.busqueda.valueChanges.pipe(
    debounceTime(300),
    distinctUntilChanged(),
    switchMap(texto => this.api.buscar(texto)) // cancela la petición anterior automáticamente
  ),
  { initialValue: [] }
);
```

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```
┌───────────┐      ┌────────────────┐
│ 'ta' llega │ ────▶│ peticion A (en │
└───────────┘      │ curso...)       │
                    └────────────────┘
                          │ CANCELADA
                          ▼
┌───────────┐      ┌────────────────┐
│'tarea' llega│────▶│ peticion B      │───▶ solo B se propaga
└───────────┘      └────────────────┘
```

```ts
resultados = toSignal(
  this.busqueda.valueChanges.pipe(
    debounceTime(300),
    distinctUntilChanged(),
    switchMap(texto => this.api.buscar(texto)) // cancela la petición anterior automáticamente
  ),
  { initialValue: [] }
);
```

```bash
mkdir -p src/app
```

```ts
// src/app/buscador.pipeline.ts
import { Observable, Subject } from 'rxjs';
import { switchMap } from 'rxjs/operators';

export interface ApiBusqueda {
  buscar(texto: string): Observable<string[]>;
}

export function crearPipelineBusqueda(entrada$: Subject<string>, api: ApiBusqueda) {
  return entrada$.pipe(switchMap((texto) => api.buscar(texto)));
}
```

```ts
// src/app/buscador.pipeline.spec.ts
import { Subject, of } from 'rxjs';
import { delay } from 'rxjs/operators';
import { crearPipelineBusqueda, ApiBusqueda } from './buscador.pipeline';

describe('switchMap cancela el Observable interno anterior', () => {
  beforeEach(() => vi.useFakeTimers()); // reloj simulado de Vitest
  afterEach(() => vi.useRealTimers());

  it('si "tarea" llega antes de que resuelva "ta", solo el resultado de "tarea" se propaga', () => {
    const apiSimulada: ApiBusqueda = {
      buscar: (texto) => of([`resultado-${texto}`]).pipe(delay(300)),
    };
    const entrada$ = new Subject<string>();
    const resultados: string[][] = [];
    crearPipelineBusqueda(entrada$, apiSimulada).subscribe((r) => resultados.push(r));

    entrada$.next('ta');
    vi.advanceTimersByTime(100); // "ta" sigue en curso (delay de 300ms)
    entrada$.next('tarea'); // switchMap cancela la busqueda de "ta"

    vi.advanceTimersByTime(300); // ahora "tarea" completa

    expect(resultados).toEqual([['resultado-tarea']]);
  });
});
```

```bash
npx ng test --watch=false
```

> **Trampa común:** Usar `switchMap` en operaciones de escritura o guardado (como un botón "Crear pedido") en lugar de búsquedas de lectura: si el usuario hace doble clic, `switchMap` cancela la petición en el cliente pero el servidor podría haber procesado ya la primera inserción, provocando inconsistencias o duplicados.

#### Ejercicio verificable 2
Intermedio. En `buscador.pipeline.spec.ts`, ¿qué ocurriría con el arreglo `resultados` al finalizar los 300 ms si reemplazáramos `switchMap` por `mergeMap` en `crearPipelineBusqueda`?

<details>
<summary>Ver solución comentada</summary>

`mergeMap` mantiene activas todas las suscripciones internas en paralelo sin cancelar `'ta'`. Al avanzar 100 ms más 300 ms, ambas respuestas completarían y `resultados` contendría `[['resultado-ta'], ['resultado-tarea']]` (en el orden en que termine cada petición, reintroduciendo la condición de carrera).

</details>

**Respuesta esperada:** [['resultado-ta'], ['resultado-tarea']]

</details>

### Tema 3: Manejo de suscripciones sin fugas de memoria · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- identificar por qué las suscripciones manuales sin cierre a flujos infinitos provocan fugas de memoria y ejecución fantasma tras destruir un componente;
- usar `takeUntilDestroyed()` en un contexto de inyección de Angular para completar automáticamente una suscripción al destruirse el componente;
- distinguir cuándo evitar la suscripción manual por completo usando `async` pipe o `toSignal()`.

**Problema real:** Un componente de seguimiento de envíos se suscribe en el constructor a un `Subject` global de notificaciones WebSocket (`notificaciones$.subscribe(...)`) sin limpiar la suscripción. Cada vez que el usuario entra y sale de la pantalla diez veces, quedan diez oyentes vivos acumulando memoria y ejecutando lógica obsoleta.

**Modelo mental:** En Angular, una suscripción manual a un flujo que no completa por sí solo es un cable conectado a una toma general: destruir la vista no desconecta el cable automáticamente. Puedes dejar que el template gestione el cable (`async` pipe), convertir el flujo en un `signal` vinculado al ciclo de vida (`toSignal`), o instalar un disyuntor conectado al `DestroyRef` del componente (`takeUntilDestroyed()`).

#### Conceptos clave
- **takeUntilDestroyed:** Operador de `@angular/core/rxjs-interop` que obtiene el `DestroyRef` del inyector activo (o uno pasado por argumento) y completa el `Observable` cuando Angular destruye ese contexto.
- **DestroyRef:** Token de inyección de `@angular/core` que representa el ciclo de destrucción del inyector actual (componente, directiva, ruta o aplicación) y expone `onDestroy(callback)`.

#### CÓMO FUNCIONA

Cuando llamas a `takeUntilDestroyed()` dentro del constructor o como inicializador de campo, Angular resuelve automáticamente el `DestroyRef` del componente mediante `inject(DestroyRef)`. Al ejecutarse `fixture.destroy()` (o al cambiar de ruta en producción), Angular dispara los callbacks de destrucción y `takeUntilDestroyed` completa el flujo, impidiendo que futuras emisiones de `eventos$` alcancen el callback de `subscribe`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```
┌────────────────┐  componente vivo  ┌─────────────────┐
│ eventos$.next(1) │ ─────────────────▶│ recibidos = [1]  │
└────────────────┘                    └─────────────────┘
        │ fixture.destroy()
        ▼
┌────────────────┐  suscripcion YA   ┌─────────────────┐
│ eventos$.next(2) │  completada      │ recibidos = [1]  │ (el 2 nunca llega)
└────────────────┘ ─────────────────▶└─────────────────┘
```

```html
<!-- async pipe: se suscribe Y se desuscribe automáticamente -->
@for (item of resultados$ | async; track item.id) { <li>{{ item.nombre }}</li> }
```

```ts
// takeUntilDestroyed: para suscripciones manuales que sí son necesarias
this.eventos$.pipe(takeUntilDestroyed()).subscribe(evento => this.procesar(evento));
```

```bash
mkdir -p src/app
```

```ts
// src/app/eventos.component.ts
import { Component } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subject } from 'rxjs';

@Component({ selector: 'app-eventos', standalone: true, template: '' })
export class EventosComponent {
  eventos$ = new Subject<number>();
  recibidos: number[] = [];

  constructor() {
    this.eventos$.pipe(takeUntilDestroyed()).subscribe((evento) => this.recibidos.push(evento));
  }
}
```

```ts
// src/app/eventos.component.spec.ts
import { TestBed } from '@angular/core/testing';
import { EventosComponent } from './eventos.component';

describe('takeUntilDestroyed completa la suscripcion al destruir el componente', () => {
  it('deja de recibir eventos despues de fixture.destroy()', () => {
    const fixture = TestBed.createComponent(EventosComponent);
    fixture.detectChanges();
    const componente = fixture.componentInstance;

    componente.eventos$.next(1);
    expect(componente.recibidos).toEqual([1]);

    fixture.destroy();
    componente.eventos$.next(2);

    expect(componente.recibidos).toEqual([1]);
  });
});
```

**Trampa común:** Llamar `takeUntilDestroyed()` sin argumentos dentro de `ngOnInit()` o de un manejador `(click)` falla con `NG0203` porque ya estás fuera del contexto de inyección; para suscripciones iniciadas en un método, inyecta `private readonly destroyRef = inject(DestroyRef)` como campo de clase y pasa `takeUntilDestroyed(this.destroyRef)`.

#### Ejercicio verificable 3
Intermedio. ¿Qué token debes inyectar como campo del componente y pasar como argumento a `takeUntilDestroyed(...)` cuando necesitas crear una suscripción dentro de un método como `ngOnInit()` o un evento de clic?

<details>
<summary>Ver solución comentada</summary>

`DestroyRef` se obtiene en el contexto de inyección (`private readonly destroyRef = inject(DestroyRef)`) y luego se pasa explícitamente a `takeUntilDestroyed(this.destroyRef)` dentro de cualquier método o callback posterior, evitando el error `NG0203`.

</details>

**Respuesta esperada:** DestroyRef

</details>

### Tema 4: Subjects y operadores de aplanamiento avanzados · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- distinguir el comportamiento de `Subject` y `BehaviorSubject` como puentes multicasting entre eventos imperativos y flujos RxJS;
- seleccionar con precisión entre `switchMap`, `mergeMap`, `concatMap` y `exhaustMap` según la semántica de concurrencia requerida;
- comprobar con `vi.useFakeTimers()` y un espía que `exhaustMap` descarta clics duplicados mientras una operación sigue en vuelo.

**Problema real:** Un usuario impaciente hace doble clic en el botón "Confirmar pago" mientras la primera petición POST tarda 600 ms en responder. Si el flujo usa `mergeMap` o un `.subscribe()` directo en el clic, salen dos cobros duplicados hacia el backend.

**Modelo mental:** Los cuatro operadores de aplanamiento responden a una sola pregunta: «¿qué hago si llega una nueva orden mientras la anterior aún no termina?». `switchMap` cancela la anterior (búsquedas), `mergeMap` las ejecuta todas a la vez (notificaciones independientes), `concatMap` las forma en cola una tras otra (escrituras cuyo orden importa) y `exhaustMap` cierra la puerta hasta que termine la actual (envíos de formulario o pagos).

#### Conceptos clave
- **exhaustMap:** Operador de aplanamiento de orden superior que ignora cualquier nueva emisión de la fuente externa mientras el `Observable` interno activo no haya completado o fallado.
- **concatMap vs mergeMap:** `concatMap` encola los `Observable`s internos y espera a que cada uno complete antes de suscribirse al siguiente; `mergeMap` se suscribe a todos inmediatamente en paralelo.
- **Subject:** Clase de RxJS que implementa simultáneamente `Observable` y `Observer`, permitiendo emitir valores manualmente mediante `.next()` hacia múltiples suscriptores compartidos (multicast).

#### LA IDEA EN UNA FRASE
**Al finalizar podrás confirmar, con el reloj simulado de Vitest (vi.useFakeTimers()) y un espía real sobre la función de envío, que exhaustMap ignora efectivamente un segundo clic de envío mientras el primero sigue en curso — la técnica real para prevenir el doble envío accidental de un formulario.**

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```
┌───────────┬──────────────────────────────────────────────┐
│ switchMap  │ cancela el anterior (buscadores)              │
│ mergeMap   │ ejecuta todos en paralelo (notificaciones)    │
│ concatMap  │ ejecuta en secuencia estricta (orden importa) │
│ exhaustMap │ ignora nuevas emisiones (prevenir doble envio)│
└───────────┴──────────────────────────────────────────────┘
```

```bash
mkdir -p src/app
```

```ts
// src/app/envio.pipeline.ts
import { Observable, Subject } from 'rxjs';
import { exhaustMap } from 'rxjs/operators';

export interface ApiEnvio {
  enviar(): Observable<string>;
}

export function crearPipelineEnvio(click$: Subject<void>, api: ApiEnvio) {
  return click$.pipe(exhaustMap(() => api.enviar()));
}
```

```ts
// src/app/envio.pipeline.spec.ts
import { Subject, of } from 'rxjs';
import { delay } from 'rxjs/operators';
import { crearPipelineEnvio, ApiEnvio } from './envio.pipeline';

describe('exhaustMap ignora clics mientras un envio esta en curso', () => {
  beforeEach(() => vi.useFakeTimers()); // reloj simulado de Vitest
  afterEach(() => vi.useRealTimers());

  it('el segundo clic durante el envio se ignora; solo un envio real ocurre', () => {
    const enviarSpy = vi.fn(() => of('ok').pipe(delay(300)));
    const apiSimulada: ApiEnvio = { enviar: enviarSpy };
    const click$ = new Subject<void>();
    const resultados: string[] = [];
    crearPipelineEnvio(click$, apiSimulada).subscribe((r) => resultados.push(r));

    click$.next();
    vi.advanceTimersByTime(100); // el envio sigue en curso (delay de 300ms)
    click$.next(); // IGNORADO por exhaustMap

    vi.advanceTimersByTime(300);

    expect(enviarSpy).toHaveBeenCalledTimes(1);
    expect(resultados).toEqual(['ok']);
  });
});
```

```bash
npx ng test --watch=false
```

```ts
click$.pipe(____(() => api.enviar()))
```

**Trampa común:** Olvidar capturar errores dentro del `Observable` interno de `exhaustMap` (por ejemplo sin `catchError` dentro del `pipe` de `api.enviar()`): si la petición falla con un error HTTP no manejado, el flujo externo completo termina con error y el botón deja de responder a futuros clics para siempre.

#### Ejercicio verificable 4
Intermedio. En el fragmento de relleno anterior (`click$.pipe(____(() => api.enviar()))`), ¿qué operador de aplanamiento garantiza que se descarten nuevos clics mientras el envío anterior sigue activo?

<details>
<summary>Ver solución comentada</summary>

`exhaustMap` ignora cualquier emisión de `click$` mientras el `Observable` devuelto por `api.enviar()` siga abierto. Una vez que completa (a los 300 ms en el test), vuelve a aceptar un nuevo clic.

</details>

**Respuesta esperada:** exhaustMap

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Observable frente a Promise**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **RxJS esencial para Angular** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
En una plantilla `@for (item of items; track $index)` eliminas el primer elemento y el estado interno de los hijos queda desfasado. ¿Por qué debes usar `track item.id` en lugar de `$index`?

#### Procedimiento recomendado antes de programar (RxJS esencial para Angular)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **RxJS esencial para Angular** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **RxJS esencial para Angular** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En interfaces reactivas modernas, el flujo de datos unidireccional actualiza el DOM solo cuando cambia el estado (signals/hooks/observables), evitando mutaciones directas y fugas de memoria al cancelar suscripciones en el desmontaje.
- **Paso 1 · Desarrollo paso a paso:** 1. Verifica tu carpeta actual con `pwd` y confirma que estás dentro de tu carpeta viva del curso.
2. Ejecuta el ejemplo base sin errores y cambia un valor concreto (por ejemplo, un texto, número o estado inicial).
3. Vuelve a ejecutar y verifica que la salida o la vista previa refleja exactamente el cambio esperado.
- **Comprobación:** Comprueba en el navegador o test de componente que el estado inicial, las transiciones y la limpieza de efectos funcionen sin errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **RxJS esencial para Angular** para evitar fallos silenciosos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **RxJS esencial para Angular** para evitar fallos silenciosos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En Angular moderno, los componentes *standalone* usan Signals (`signal`, `computed`, `effect`) o RxJS con flujo unidireccional, inyección de dependencias mediante `inject()` y detección de cambios granular sin mutaciones ocultas.
- **Paso 1 · Desarrollo paso a paso:** 1. Identifica qué entrada puede romper el comportamiento normal (cadena vacía, `null`, `undefined` o número negativo).
2. Agrega una guarda explícita al inicio de la función o componente que devuelva un mensaje o estado seguro.
3. Prueba tanto el caso válido como el caso inválido y confirma que ninguno lanza una excepción sin controlar.
- **Comprobación:** Ejecuta `ng test` / prueba unitaria verificando que las señales actualicen la vista y no queden suscripciones abiertas.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Extiende la solución de **RxJS esencial para Angular** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Extiende la solución de **RxJS esencial para Angular** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Extrae la transformación de datos a una función pura sin dependencias del DOM.
2. Invoca esa función tanto desde la interfaz como desde un archivo de verificación rápida o prueba unitaria.
3. Confirma con entrada válida y entrada límite que el resultado coincide con lo esperado.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 5](/curso/angular/5) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 7](/curso/angular/7).
