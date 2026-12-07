# Módulo 14: Pruebas de signals, E2E, animación y TransferState

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Pruebas de signals, E2E, animación y TransferState**, comprobando su comportamiento con pruebas reproducibles.

Este módulo reúne cuatro técnicas que no aparecen antes en el curso, cada una verificada con la herramienta real (Vitest, Playwright, transiciones CSS con `prefers-reduced-motion` y `TransferState`). `TestBed` y `ComponentFixture` se enseñan en el Módulo 10, Tema 1; SSR, hidratación e `isPlatformBrowser`, en el Módulo 11, Temas 1 y 2.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Pruebas de Signals**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Pruebas de signals, E2E, animación y TransferState**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Angular organiza la aplicación mediante un árbol de componentes *standalone*, **inyección de dependencias jerárquica** y reactividad explícita basada en **Signals** y RxJS. La detección de cambios actualiza el DOM de forma granular cuando cambian las señales leídas en la plantilla, evitando ciclos innecesarios si mantienes el estado predecible e inmutable. En este módulo aplicas exactamente ese principio al trabajar con **Pruebas de signals, E2E, animación y TransferState**.

**Ficha conceptual (las 5 preguntas clave para Pruebas de signals, E2E, animación y TransferState):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Pruebas de signals, E2E, animación y TransferState** dentro de `angular`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Pruebas de signals, E2E, animación y TransferState** en proyectos de angular. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `angular`. |
| **Por qué se aplica aquí** | Porque dominar **Pruebas de signals, E2E, animación y TransferState** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Pruebas de signals, E2E, animación y TransferState**. |


### Tema 1: Pruebas de Signals · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Comprobar mediante un espía (`vi.fn`) que `computed()` memoiza su valor y no reejecuta su función mientras sus señales fuente no cambien.
- Verificar que `computed()` solo recalcula de forma perezosa cuando una dependencia real cambia y vuelve a ser leída.
- Probar un `effect()` fuera de un componente usando `TestBed.runInInjectionContext()` y `TestBed.tick()` para vaciar la cola de efectos.

**Problema real:** Un test unitario de un servicio con `effect()` falla con `NG0203` al llamarlo sin contexto de inyección, o pasa en falso porque el desarrollador modifica un `signal` y hace el `expect(...)` sin llamar antes a `TestBed.tick()`, leyendo un array vacío antes de que el efecto se ejecute.

**Modelo mental:** Los signals de Angular son *pull-based* para `computed()` (solo recalculan cuando alguien los lee y alguna dependencia fue marcada como sucia) y *scheduled* para `effect()` (se registran en un contexto de inyección y se ejecutan cuando Angular vacía los efectos con `TestBed.tick()` o detección de cambios).

#### Conceptos clave
- **`TestBed.tick()`:** Método de testing de Angular que ejecuta la detección de cambios pendiente y vacía la cola de `effect()` registrados en el entorno de pruebas.
- **Espía (`vi.fn`):** Función instrumentada de Vitest que registra cuántas veces y con qué argumentos fue invocada una función real.

#### LA ANALOGÍA
**Conceptos clave:** memoización de `computed()`, `effect()` dentro de un contexto de inyección, `TestBed.runInInjectionContext`.

`computed(() => ...)` solo reevalúa su función cuando alguna de las señales que lee internamente cambió desde la última evaluación; leerlo repetidamente sin que sus dependencias cambien devuelve el valor cacheado sin re-ejecutar la función. `effect()` necesita un contexto de inyección de Angular para registrarse correctamente; en un test sin componente, `TestBed.runInInjectionContext(() => effect(...))` provee ese contexto.

**Analogía:** un `computed()` es como un asistente que solo recalcula el total de una factura cuando alguna línea de la factura realmente cambió, en vez de repetir la suma completa cada vez que alguien simplemente pregunta el total.

**Diagrama:**

```mermaid
flowchart LR
  S["signal(precio)"] --> C["computed(() => calcular(precio))"]
  C -->|primera lectura| E1[ejecuta la función, cachea]
  C -->|lecturas repetidas SIN cambio| E2[devuelve el valor cacheado, NO reejecuta]
  S -->|cambia| C
  C -->|siguiente lectura| E3[reejecuta: dependencia cambió]
```

#### CÓMO FUNCIONA

1. **Evaluación perezosa y memoización inicial:** Cuando declaras `computed(() => calcular(precio()))`, la función no corre hasta la primera lectura; al leerlo por primera vez, Angular ejecuta `calcular`, registra `precio` como dependencia y cachea el resultado.
2. **Reutilización sin recalcular:** En lecturas repetidas mientras `precio` no haya cambiado, `computed()` devuelve inmediatamente el valor almacenado sin volver a invocar `calcular`.
3. **Invalidación dirigida al mutar el signal:** Cuando `precio.set(...)` cambia el valor, el `computed` queda marcado como sucio y solo en la siguiente lectura vuelve a ejecutar la función con el valor actualizado (y si hay un `effect()`, requiere contexto de inyección y `TestBed.tick()` en pruebas).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir -p src/app
```

```ts
// src/app/carrito.signals.spec.ts
import { signal, computed, effect } from '@angular/core';
import { TestBed } from '@angular/core/testing';

describe('computed() memoiza su resultado real', () => {
  it('no reejecuta la función si la dependencia no cambió', () => {
    const calculo = vi.fn((precio: number, cantidad: number) => precio * cantidad);
    const precio = signal(10);
    const cantidad = signal(2);
    const total = computed(() => calculo(precio(), cantidad()));

    expect(total()).toBe(20);
    expect(total()).toBe(20); // segunda lectura, SIN cambiar ninguna dependencia
    expect(total()).toBe(20); // tercera lectura, tampoco cambia nada

    expect(calculo).toHaveBeenCalledTimes(1); // memoización real: la función solo se ejecutó UNA vez
  });

  it('reejecuta solo cuando la dependencia real cambia', () => {
    const calculo = vi.fn((precio: number) => precio * 2);
    const precio = signal(10);
    const doble = computed(() => calculo(precio()));

    expect(doble()).toBe(20);
    precio.set(15); // AHORA sí cambia la dependencia real
    expect(doble()).toBe(30);

    expect(calculo).toHaveBeenCalledTimes(2); // una ejecución por cada cambio real de dependencia
  });

  it('effect() requiere un contexto de inyección real de Angular', () => {
    TestBed.runInInjectionContext(() => {
      const contador = signal(0);
      const valoresObservados: number[] = [];

      effect(() => valoresObservados.push(contador()));

      TestBed.tick();
      contador.set(5);
      TestBed.tick();

      expect(valoresObservados).toEqual([0, 5]);
    });
  });
});
```

```bash
npx ng test --watch=false
```

```ts
expect(calculo).____(1);
```

> **Trampa común:** Olvidar llamar a `TestBed.tick()` después de `contador.set(5)` al testear un `effect()`: los efectos en Angular se ejecutan de forma diferida en el ciclo de sincronización, no síncronamente dentro de `.set()`, por lo que `valoresObservados` aún no contendrá el `5` sin el `tick()`.

#### Ejercicio verificable 1

En `carrito.signals.spec.ts`, si en el segundo test ejecutas `precio.set(15)` pero NO vuelves a leer `doble()`, ¿cuántas veces habrá sido invocada la función espía `calculo` y qué método completa el hueco `expect(calculo).____(1)`?

**Respuesta esperada:** `calculo` solo habrá sido invocada `1` vez (la lectura inicial `doble()`), porque `computed()` es perezoso y no recalcula hasta que alguien vuelve a leerlo; el hueco se completa con `toHaveBeenCalledTimes`.

</details>

### Tema 2: Cypress y Playwright · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Escribir un test E2E con Playwright que navega a una ruta real y verifica un flujo completo de usuario.
- Localizar elementos mediante roles accesibles (`getByRole('button', { name: ... })` y `getByRole('status')`) en lugar de selectores CSS frágiles.
- Aprovechar el *auto-waiting* integrado de las aserciones web-first (`await expect(boton).toBeVisible()`) para evitar `sleep` arbitrarios y tests inestables.

**Problema real:** Una suite E2E se rompe en cada sprint porque los tests buscan `.btn-confirm-3 > span` y usan `waitForTimeout(2000)`; en cuanto diseño cambia una clase CSS o el servidor tarda 2.1 segundos en CI, decenas de pruebas fallan aunque la funcionalidad siga intacta para el usuario.

**Modelo mental:** Un test E2E de Playwright interactúa con la aplicación desde el mismo contrato que un usuario real y un lector de pantalla: roles ARIA y nombres accesibles. Además, cada locator y aserción `await expect(...)` reintenta automáticamente hasta que el DOM alcanza el estado esperado o expira el timeout, eliminando condiciones de carrera.

#### Conceptos clave
- **Locator por rol (`getByRole`):** Estrategia de búsqueda de Playwright basada en el rol ARIA y nombre accesible del elemento, resistente a refactors de CSS y validación implícita de accesibilidad.
- **Región de estado (`role="status"`):** Contenedor semántico con `aria-live="polite"` usado para anunciar confirmaciones («Entrega confirmada») sin robar el foco del usuario.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```
┌── Selector CSS frágil ────────────┐  .btn-confirm-3 — se rompe con refactors de estilo
└──────────────────────────┘
┌── Locator accesible ──────────────┐  getByRole('button', {name:'Confirmar'}) — estable
└──────────────────────────┘
```

```bash
npm install -D @playwright/test
mkdir -p e2e
```

```ts
// e2e/confirmar-entrega.spec.ts
import { test, expect } from '@playwright/test';

test('un conductor puede confirmar una entrega desde la interfaz real', async ({ page }) => {
  await page.goto('http://localhost:4200/entregas/PED-001');

  // locator por ROL accesible, no por clase CSS frágil
  const boton = page.getByRole('button', { name: 'Confirmar entrega' });
  await expect(boton).toBeVisible(); // auto-waiting real: espera hasta que sea visible

  await boton.click();

  const estado = page.getByRole('status'); // región con aria-live, anunciada a lectores de pantalla
  await expect(estado).toHaveText('Entrega confirmada');
});
```

```bash
npx playwright test e2e/confirmar-entrega.spec.ts
```

```ts
const boton = page.____('button', { name: 'Confirmar entrega' });
```

> **Trampa común:** Usar `await page.waitForTimeout(3000)` antes de comprobar el mensaje de confirmación o buscar elementos con `page.locator('.btn-primary')`: los tiempos fijos vuelven lenta y frágil la suite en CI, y las clases visuales acoplan el test al estilo en lugar del comportamiento.

#### Ejercicio verificable 2

En `e2e/confirmar-entrega.spec.ts`, ¿qué método completa `page.____('button', { name: 'Confirmar entrega' })` y qué doble ventaja aporta localizar el mensaje final con `page.getByRole('status')` en lugar de `page.locator('.toast')`?

**Respuesta esperada:** El método es `getByRole`. Usar `page.getByRole('status')` evita que el test se rompa si cambia la clase CSS `.toast` y, al mismo tiempo, verifica que la confirmación usa una región accesible anunciable por lectores de pantalla.

</details>

### Tema 3: Animaciones accesibles · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Consultar `window.matchMedia('(prefers-reduced-motion: reduce)')` de forma segura para SSR (comprobando `typeof window !== 'undefined'`).
- Derivar la duración de una transición CSS mediante un `computed()` que reduce la duración a `1` ms cuando el usuario prefiere movimiento reducido.
- Testear ambas ramas de la preferencia del sistema operativo sin depender de la configuración real del navegador en CI.

**Problema real:** Una notificación deslizante con `transition-duration: 300ms` ignora la preferencia de accesibilidad del sistema operativo (causando mareo a usuarios con sensibilidad vestibular) o lanza `ReferenceError: window is not defined` durante el renderizado en servidor (SSR) al acceder directamente a `window.matchMedia`.

**Modelo mental:** La preferencia `prefers-reduced-motion: reduce` es una señal del entorno del usuario que debe alimentar el estado reactivo de la animación. Al leerla detrás de una guarda de entorno (`typeof window !== 'undefined'`) y derivar `duracionMs` con `computed()`, el componente degrada con gracia en SSR, respeta la accesibilidad en el navegador y sigue siendo 100 % determinista en tests unitarios.

#### Conceptos clave
- **`prefers-reduced-motion: reduce`:** Media query estándar del sistema operativo y navegador que indica que el usuario solicita minimizar animaciones y transiciones.
- **`window.matchMedia`:** API del DOM que evalúa una media query CSS desde JavaScript y devuelve un `MediaQueryList` con la propiedad booleana `.matches`.
- **Guarda SSR (`typeof window !== 'undefined'`):** Comprobación defensiva que evita fallos al ejecutar código que toca APIs exclusivas del navegador en entornos de servidor Node.js.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
  M["matchMedia('prefers-reduced-motion: reduce')"] --> D{"¿matches === true?"}
  D -->|sí| R[duración de animación = 1ms]
  D -->|no| N[duración de animación normal]
```

1. **Consulta segura de la preferencia del sistema:** El componente consulta `window.matchMedia('(prefers-reduced-motion: reduce)')` (protegido con `typeof window !== 'undefined'` para no fallar en SSR) y almacena el resultado en un signal.
2. **Derivación reactiva de la duración:** Un `computed()` evalúa `matches === true`: si el usuario activó movimiento reducido, colapsa la duración a `1ms` (prácticamente instantánea, preservando eventos `transitionend`); si es `false`, mantiene la duración normal.
3. **Respeto dinámico de accesibilidad:** Al reflejar ese valor en la plantilla, evitas mareos vestibulares sin deshabilitar la funcionalidad ni romper el renderizado en servidor.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir -p src/app
```

```ts
// src/app/notificacion-animada.component.ts
import { Component, computed, signal } from '@angular/core';

@Component({
  selector: 'app-notificacion-animada',
  standalone: true,
  template: `<div class="notificacion" [style.transition-duration.ms]="duracionMs()">Entrega confirmada</div>`,
})
export class NotificacionAnimadaComponent {
  private prefiereMovimientoReducido = signal(
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  duracionMs = computed(() => (this.prefiereMovimientoReducido() ? 1 : 300));

  // expuesto para testing: permite inyectar la preferencia sin depender del entorno real del navegador de CI
  establecerPreferenciaParaTest(valor: boolean) {
    this.prefiereMovimientoReducido.set(valor);
  }
}
```

```ts
// src/app/notificacion-animada.component.spec.ts
import { TestBed } from '@angular/core/testing';
import { NotificacionAnimadaComponent } from './notificacion-animada.component';

describe('NotificacionAnimadaComponent', () => {
  it('usa una duracion minima cuando el usuario prefiere movimiento reducido', async () => {
    await TestBed.configureTestingModule({ imports: [NotificacionAnimadaComponent] }).compileComponents();
    const fixture = TestBed.createComponent(NotificacionAnimadaComponent);

    fixture.componentInstance.establecerPreferenciaParaTest(true); // simula prefers-reduced-motion: reduce
    fixture.detectChanges();

    expect(fixture.componentInstance.duracionMs()).toBe(1);
  });

  it('usa la duracion normal cuando el usuario NO prefiere movimiento reducido', async () => {
    await TestBed.configureTestingModule({ imports: [NotificacionAnimadaComponent] }).compileComponents();
    const fixture = TestBed.createComponent(NotificacionAnimadaComponent);

    fixture.componentInstance.establecerPreferenciaParaTest(false);
    fixture.detectChanges();

    expect(fixture.componentInstance.duracionMs()).toBe(300);
  });
});
```

```bash
npx ng test --watch=false
```

```ts
window.matchMedia('____').matches
```

**Trampa común:** Usar `0ms` en lugar de `1ms` cuando tu código depende del evento `transitionend` para desmontar un elemento del DOM: con `0ms` el navegador no dispara `transitionend` y el nodo puede quedar huérfano; usar `1ms` elimina el movimiento perceptible manteniendo intacto el ciclo de eventos CSS.

#### Ejercicio verificable 3

En `NotificacionAnimadaComponent`, ¿qué cadena completa el hueco `window.matchMedia('____').matches` y qué valor devuelve `duracionMs()` cuando el componente se instancia en un entorno SSR donde `window` es `undefined`?

**Respuesta esperada:** La cadena es `'(prefers-reduced-motion: reduce)'`. En SSR (`typeof window === 'undefined'`), `prefiereMovimientoReducido` se inicializa en `false`, por lo que `duracionMs()` devuelve `300` sin lanzar `ReferenceError`.

</details>

### Tema 4: SSR y TransferState · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Crear claves tipadas con `makeStateKey<T>('...')` para serializar datos obtenidos en el servidor SSR dentro del HTML inicial.
- Leer datos transferidos mediante `TransferState.get(key, defaultValue)` y comprobar su presencia con `hasKey(key)` sin repetir la petición HTTP en el cliente.
- Verificar en tests unitarios tanto la recuperación de un valor transferido como el retorno seguro del valor por defecto cuando la clave no existe.

**Problema real:** Una página SSR consulta la lista de entregas en el servidor y envía el HTML ya renderizado, pero al hidratarse en el navegador el servicio vuelve a ejecutar la misma petición HTTP, provocando un parpadeo de carga innecesario y duplicando el tráfico hacia el backend.

**Modelo mental:** `TransferState` es un mapa clave-valor compartido entre servidor y cliente a través de una etiqueta `<script id="ng-state" type="application/json">` incrustada en el HTML. Lo que el servidor guarda con `state.set(KEY, datos)` viaja serializado junto al documento y queda disponible de inmediato para `state.get(KEY, default)` durante la hidratación.

#### Conceptos clave
- **`TransferState`:** Servicio de `@angular/core` que transfiere datos serializables en JSON desde el renderizado en servidor (SSR) hacia la aplicación hidratada en el cliente.
- **`makeStateKey<T>`:** Función fábrica que crea una clave tipada única para leer y escribir entradas en `TransferState` con seguridad de tipos.
- **Doble fetch en hidratación:** Antipatron en SSR donde el cliente repite al arrancar una petición HTTP que el servidor ya había resuelto segundos antes.

#### CÓMO FUNCIONA
```mermaid
sequenceDiagram
  participant SV as Servidor (SSR)
  participant HTML as HTML enviado
  participant CL as Cliente (hidratación)
  SV->>SV: fetch entregas + state.set(KEY, datos)
  SV->>HTML: embebe datos serializados
  HTML->>CL: cliente lee state.get(KEY, default)
  CL->>CL: NO repite la petición HTTP
```

1. **Escritura en el servidor durante SSR:** El servidor obtiene las entregas desde la API y las guarda en `TransferState` mediante `state.set(KEY, datos)` usando una clave tipada creada con `makeStateKey`.
2. **Serialización incrustada en el HTML:** Al renderizar la respuesta, Angular serializa ese mapa dentro de `<script id="ng-state" type="application/json">` en el mismo documento HTML enviado al navegador.
3. **Reutilización sin doble petición al hidratar:** Cuando la aplicación se hidrata en el cliente, consulta `state.get(KEY, default)` y consume los datos ya presentes en memoria, evitando repetir la llamada HTTP y eliminando el parpadeo de carga.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir -p src/app
```

```ts
// src/app/entregas-transfer-state.spec.ts
import { TestBed } from '@angular/core/testing';
import { TransferState, makeStateKey } from '@angular/core';

const ENTREGAS_KEY = makeStateKey<string[]>('entregas-pendientes');

describe('TransferState evita repetir la peticion HTTP original', () => {
  it('el cliente lee el valor transferido por el servidor sin pedirlo de nuevo', () => {
    TestBed.configureTestingModule({ providers: [TransferState] });
    const state = TestBed.inject(TransferState);

    // simula lo que el servidor habria hecho: guardar el resultado de una peticion HTTP real
    state.set(ENTREGAS_KEY, ['PED-001', 'PED-002']);

    // simula la lectura del cliente al hidratarse: NO hay ninguna llamada HTTP aqui
    const entregasRecibidas = state.get(ENTREGAS_KEY, [] as string[]);

    expect(entregasRecibidas).toEqual(['PED-001', 'PED-002']);
    expect(state.hasKey(ENTREGAS_KEY)).toBe(true);
  });

  it('si la clave nunca fue transferida, get devuelve el valor por defecto explicito', () => {
    TestBed.configureTestingModule({ providers: [TransferState] });
    const state = TestBed.inject(TransferState);

    const CLAVE_INEXISTENTE = makeStateKey<string[]>('nunca-transferida');
    const resultado = state.get(CLAVE_INEXISTENTE, ['valor-por-defecto']);

    expect(resultado).toEqual(['valor-por-defecto']); // el default explicito, no un error ni undefined
  });
});
```

```bash
npx ng test --watch=false
```

```ts
const entregas = state.____(ENTREGAS_KEY, [] as string[]);
```

**Trampa común:** Guardar en `TransferState` objetos no serializables en JSON (como instancias de `Date`, `Map`, `Set` o funciones) o olvidar limpiar la clave con `state.remove(ENTREGAS_KEY)` cuando el usuario navega a otra vista que sí debe refrescar los datos: los tipos no JSON se corrompen al serializar y una clave vieja puede servir datos desactualizados en navegaciones posteriores.

#### Ejercicio verificable 4

En `entregas-transfer-state.spec.ts`, ¿qué método completa `state.____(ENTREGAS_KEY, [] as string[])` y qué devuelve exactamente cuando se consulta `CLAVE_INEXISTENTE` con `['valor-por-defecto']`?

**Respuesta esperada:** El método es `get` (`state.get(ENTREGAS_KEY, [] as string[])`). Cuando la clave nunca fue guardada con `set`, `state.get(...)` no lanza error ni devuelve `undefined`, sino que retorna exactamente el valor por defecto pasado como segundo argumento (`['valor-por-defecto']`).

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Pruebas de Signals**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Pruebas de signals, E2E, animación y TransferState** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un componente con `ChangeDetectionStrategy.OnPush` muta `this.lista.push(nuevo)` sin crear una nueva referencia ni usar `signal`. ¿Por qué la vista no se actualiza?

#### Procedimiento recomendado antes de programar (Pruebas de signals, E2E, animación y TransferState)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Pruebas de signals, E2E, animación y TransferState** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Pruebas de signals, E2E, animación y TransferState** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En interfaces reactivas modernas, el flujo de datos unidireccional actualiza el DOM solo cuando cambia el estado (signals/hooks/observables), evitando mutaciones directas y fugas de memoria al cancelar suscripciones en el desmontaje.
- **Paso 1 · Desarrollo paso a paso:** 1. Verifica tu carpeta actual con `pwd` y confirma que estás dentro de tu carpeta viva del curso.
2. Ejecuta el ejemplo base sin errores y cambia un valor concreto (por ejemplo, un texto, número o estado inicial).
3. Vuelve a ejecutar y verifica que la salida o la vista previa refleja exactamente el cambio esperado.
- **Comprobación:** Comprueba en el navegador o test de componente que el estado inicial, las transiciones y la limpieza de efectos funcionen sin errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Pruebas de signals, E2E, animación y TransferState** para evitar fallos silenciosos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Pruebas de signals, E2E, animación y TransferState** para evitar fallos silenciosos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En Angular moderno, los componentes *standalone* usan Signals (`signal`, `computed`, `effect`) o RxJS con flujo unidireccional, inyección de dependencias mediante `inject()` y detección de cambios granular sin mutaciones ocultas.
- **Paso 1 · Desarrollo paso a paso:** 1. Identifica qué entrada puede romper el comportamiento normal (cadena vacía, `null`, `undefined` o número negativo).
2. Agrega una guarda explícita al inicio de la función o componente que devuelva un mensaje o estado seguro.
3. Prueba tanto el caso válido como el caso inválido y confirma que ninguno lanza una excepción sin controlar.
- **Comprobación:** Ejecuta `ng test` / prueba unitaria verificando que las señales actualicen la vista y no queden suscripciones abiertas.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Extiende la solución de **Pruebas de signals, E2E, animación y TransferState** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Extiende la solución de **Pruebas de signals, E2E, animación y TransferState** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Extrae la transformación de datos a una función pura sin dependencias del DOM.
2. Invoca esa función tanto desde la interfaz como desde un archivo de verificación rápida o prueba unitaria.
3. Confirma con entrada válida y entrada límite que el resultado coincide con lo esperado.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 13](/curso/angular/13) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 15](/curso/angular/15).
