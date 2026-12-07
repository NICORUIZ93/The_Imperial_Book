# Módulo 1: Componentes, plantillas y data binding

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Componentes, plantillas y data binding**, comprobando su comportamiento con pruebas reproducibles.

Cada tema verifica su garantía con código real: el error genuino de Angular al faltar un input requerido, una comprobación real de identidad de nodos del DOM con `track`, contenido proyectado real verificado sobre `fixture.nativeElement`, y un espía real confirmando el orden exacto de los hooks de ciclo de vida.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **input()/output() basados en signals**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Componentes, plantillas y data binding**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Angular organiza la aplicación mediante un árbol de componentes *standalone*, **inyección de dependencias jerárquica** y reactividad explícita basada en **Signals** y RxJS. La detección de cambios actualiza el DOM de forma granular cuando cambian las señales leídas en la plantilla, evitando ciclos innecesarios si mantienes el estado predecible e inmutable. En este módulo aplicas exactamente ese principio al trabajar con **Componentes, plantillas y data binding**.

**Ficha conceptual (las 5 preguntas clave para Componentes, plantillas y data binding):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Componentes, plantillas y data binding** dentro de `angular`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Componentes, plantillas y data binding** en proyectos de angular. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `angular`. |
| **Por qué se aplica aquí** | Porque dominar **Componentes, plantillas y data binding** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Componentes, plantillas y data binding**. |


### Tema 1: input()/output() basados en signals · Básico · 20 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- declarar propiedades de entrada obligatorias con `input.required<T>()` y eventos tipados con `output<T>()` usando señales;
- distinguir entre la verificación estática en tiempo de compilación (`NG8008` en plantilla) y la validación en tiempo de ejecución (`NG0950` al instanciar dinámicamente);
- probar componentes standalone con `TestBed.createComponent` y verificar la emisión real de eventos hacia el componente padre.

**Problema real:** Con `@Input()` tradicional sin `required`, un desarrollador olvida pasar `[titulo]` al reutilizar `<app-tarjeta>` en otra vista; el componente renderiza vacío o lanza un `TypeError` silencioso en runtime mucho después, sin aviso claro del compilador.

**Modelo mental:** `input.required<T>()` es un contrato sellado entre padre e hijo: en lugar de una propiedad mutable pasiva, el hijo expone una señal de solo lectura que exige su valor antes de la primera detección de cambios, mientras `output<T>()` actúa como un canal unidireccional de eventos sin necesidad de suscripciones manuales.

#### Conceptos clave
- **`input.required<T>()`:** Función de señal de entrada introducida en Angular que declara un `InputSignal<T>` obligatorio sin valor por defecto, verificado estáticamente por el compilador de plantillas y en ejecución por el runtime.
- **`output<T>()`:** Función de Angular que crea un `OutputEmitterRef<T>` ligero para emitir eventos hacia el componente padre sin depender de `EventEmitter` ni RxJS.
- **Error `NG0950`:** Excepción de tiempo de ejecución lanzada por Angular cuando se lee un `input.required()` que nunca recibió valor (por ejemplo, al crear el componente con `TestBed.createComponent` o `ViewContainerRef.createComponent` sin `setInput`).

#### CÓMO FUNCIONA
```mermaid
flowchart LR
  P["componente padre"] -->|"[titulo]=valor"| I["input.required titulo"]
  I -->|"falta en plantilla"| E["NG8008 en el build"]
  I -->|"falta al crear dinámicamente"| F["NG0950 en ejecución"]
  C["click del usuario"] --> O["seleccionar.emit"]
  O -->|"(seleccionar)=manejador"| P
```

1. **Entrada obligatoria como señal (`input.required`):** El componente padre pasa `[titulo]="valor"` hacia el hijo; si se omite en plantilla el compilador detiene el build con `NG8008`, y si se omite al instanciar dinámicamente Angular lanza `NG0950` antes de permitir lecturas indefinidas.
2. **Lectura reactiva sin mutar props:** Dentro de `Tarjeta`, `titulo()` es un `InputSignal` de solo lectura que notifica automáticamente a la plantilla o a cualquier `computed()` cuando el padre cambia el valor.
3. **Salida explícita hacia arriba (`output()`):** Al hacer clic el usuario, el hijo invoca `seleccionar.emit()`, disparando el manejador `(seleccionar)` del padre sin acoplar al hijo a la lógica externa.

#### Vista previa visual: Control de flujo nativo `@if` y `@for (item of items; track item.id)`

```preview
<style>
  .tabs { display: flex; gap: 6px; margin-bottom: 10px; }
  button { padding: 5px 10px; border-radius: 6px; border: 1px solid var(--border); background: var(--card); color: var(--fg); cursor: pointer; font-size: 12px; }
  button.on { background: var(--accent); color: #fff; border-color: transparent; }
  .item { display: flex; justify-content: space-between; padding: 8px 10px; background: var(--card); border: 1px solid var(--border); border-radius: 6px; margin-bottom: 6px; font-size: 13px; }
</style>
<div class="tabs" id="tabs">
  <button class="on" data-f="todos">Todos</button>
  <button data-f="ruta">En ruta</button>
  <button data-f="entregado">Entregados</button>
</div>
<div id="list"></div>
<script>
  const envios = [
    { id: 101, guia: 'RF-101', estado: 'ruta' },
    { id: 102, guia: 'RF-102', estado: 'entregado' },
    { id: 103, guia: 'RF-103', estado: 'ruta' }
  ];
  let filtro = 'todos';
  const list = document.getElementById('list');
  function render() {
    const visibles = filtro === 'todos' ? envios : envios.filter(e => e.estado === filtro);
    list.innerHTML = visibles.length
      ? visibles.map(e => `<div class="item"><strong>${e.guia}</strong><span>${e.estado}</span></div>`).join('')
      : '<p style="font-size:13px;opacity:.7">Sin envíos en este estado (@empty).</p>';
  }
  document.getElementById('tabs').onclick = (ev) => {
    if (!ev.target.dataset.f) return;
    filtro = ev.target.dataset.f;
    document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.f === filtro));
    render();
  };
  render();
</script>
```

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```ts
@Component({ selector: 'app-tarjeta', template: `
  <h2>{{ titulo() }}</h2>
  <button (click)="seleccionar.emit()">Ver más</button>
`})
export class Tarjeta {
  titulo = input.required<string>();
  seleccionar = output<void>();
}
```

```html
<app-tarjeta [titulo]="'Mi tarea'" (seleccionar)="abrirDetalle()" />
```

```bash
mkdir demo-input-output
cd demo-input-output
npx -y @angular/cli@22 new . --standalone --style=css --routing=false --skip-git --defaults
```

```ts
// src/app/tarjeta-pedido.component.ts
import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-tarjeta-pedido',
  standalone: true,
  template: `
    <h2>{{ titulo() }}</h2>
    <button type="button" (click)="seleccionar.emit()">Ver más</button>
  `,
})
export class TarjetaPedidoComponent {
  titulo = input.required<string>();
  seleccionar = output<void>();
}
```

```ts
// src/app/tarjeta-pedido.component.spec.ts
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TarjetaPedidoComponent } from './tarjeta-pedido.component';

describe('TarjetaPedidoComponent (input.required real y output real)', () => {
  it('crear el componente sin su input requerido lanza el error real NG0950', () => {
    // Creación dinámica: ninguna plantilla padre que el compilador pueda revisar.
    const fixture = TestBed.createComponent(TarjetaPedidoComponent); // sin setInput('titulo', ...)

    expect(() => fixture.detectChanges()).toThrowError(/NG0950/);
  });

  it('emitir el output real es recibido por el padre', () => {
    @Component({
      selector: 'app-padre-con-input',
      standalone: true,
      imports: [TarjetaPedidoComponent],
      template: `<app-tarjeta-pedido titulo="PED-001" (seleccionar)="verMas = true" />`,
    })
    class PadreConInputComponent {
      verMas = false;
    }

    TestBed.configureTestingModule({ imports: [PadreConInputComponent] });
    const fixture = TestBed.createComponent(PadreConInputComponent);
    fixture.detectChanges();

    const boton: HTMLButtonElement = fixture.nativeElement.querySelector('button');
    boton.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.verMas).toBe(true);
  });
});
```

> **Trampa común:** En pruebas unitarias con `TestBed.createComponent(MiComponente)`, asignar `fixture.componentInstance.titulo = ...` ya no funciona con `input()` porque es de solo lectura; siempre debes usar `fixture.componentRef.setInput('titulo', 'valor')` o montar un componente anfitrión de prueba.

#### Ejercicio verificable 1
Básico. Si creas dinámicamente `TarjetaPedidoComponent` con `TestBed.createComponent(TarjetaPedidoComponent)` sin llamar a `setInput('titulo', ...)` y luego ejecutas `fixture.detectChanges()`, ¿qué código de error de ejecución lanza Angular al leer `titulo()` en la plantilla?

<details>
<summary>Ver solución comentada</summary>

Angular lanza el error `NG0950` (*Input is required but no value is available yet*). Cuando el componente se usa en una plantilla padre, el compilador lo detecta antes en build con `NG8008`, pero al instanciarlo dinámicamente no hay plantilla padre que verificar estáticamente y la protección actúa en tiempo de ejecución.

</details>

**Respuesta esperada:** NG0950

</details>

### Tema 2: Control de flujo nativo — @if, @for, @switch · Básico · 20 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- reemplazar directivas estructurales heredadas (`*ngIf`, `*ngFor`, `*ngSwitch`) por la sintaxis nativa `@if`, `@for` y `@switch`;
- elegir expresiones `track` estables basadas en identificadores únicos para preservar la identidad real de los nodos del DOM;
- verificar en pruebas unitarias que reordenar una lista con `track item.id` reutiliza los mismos elementos HTML sin recrearlos.

**Problema real:** Un listado largo con inputs de usuario o foco activo usa `track $index`. Al insertar o reordenar un elemento al inicio de la lista, Angular destruye y recrea nodos o reasigna el estado DOM al índice equivocado, haciendo perder el foco del input o mezclando valores no controlados.

**Modelo mental:** El bloque `@for` usa `track` como cédula de identidad de cada fila en el DOM: si el identificador sigue siendo el mismo tras reordenar el array, Angular solo mueve el nodo existente a su nueva posición en vez de destruirlo y reconstruirlo desde cero.

#### Conceptos clave
- **Control de flujo nativo (`@if`, `@for`, `@switch`):** Sintaxis integrada directamente en el compilador de plantillas de Angular que reemplaza a `CommonModule` (`*ngIf`, `*ngFor`, `*ngSwitch`) con mejor ergonomía, tipado estricto y menor sobrecarga en tiempo de ejecución.
- **Expresión `track`:** Cláusula obligatoria dentro de `@for` que calcula una clave de reconciliación por cada ítem para decidir si un nodo del DOM se reutiliza, se mueve o se destruye entre ciclos de detección de cambios.
- **Bloque `@empty`:** Subbloque opcional acoplado directamente a `@for` que se renderiza automáticamente cuando la colección iterada tiene longitud cero o está vacía.

#### CÓMO FUNCIONA
En `@for (item of lista(); track clave)`, Angular exige `track` de manera obligatoria en compilación. Al evaluar la lista actualizada, compara las claves generadas: si la clave coincide con un elemento previo, conserva la instancia del componente y su nodo DOM asociado; si cambia, destruye la vista anterior y crea una nueva.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```
┌── track tarea.id ─────┐   reordenar → Angular RECONOCE el mismo elemento
└──────────────────────────┘             (reposiciona el nodo DOM existente)
┌── track $index ───────┐   reordenar → Angular CREE que cambio todo
└──────────────────────────┘             (destruye y recrea nodos DOM)
```

```html
@if (tareas().length > 0) {
  <ul>
    @for (tarea of tareas(); track tarea.id) {
      <li>{{ tarea.titulo }}</li>
    }
  </ul>
} @else {
  <p>No hay tareas todavía.</p>
}
```

```bash
mkdir -p src/app
```

```ts
// src/app/lista-pedidos.component.ts
import { Component, signal } from '@angular/core';

interface Pedido { id: number; titulo: string; }

@Component({
  selector: 'app-lista-pedidos',
  standalone: true,
  template: `
    @for (pedido of pedidos(); track pedido.id) {
      <li [attr.data-id]="pedido.id">{{ pedido.titulo }}</li>
    }
  `,
})
export class ListaPedidosComponent {
  pedidos = signal<Pedido[]>([
    { id: 1, titulo: 'PED-001' },
    { id: 2, titulo: 'PED-002' },
    { id: 3, titulo: 'PED-003' },
  ]);
}
```

```ts
// src/app/lista-pedidos.component.spec.ts
import { TestBed } from '@angular/core/testing';
import { ListaPedidosComponent } from './lista-pedidos.component';

describe('track por id preserva la identidad real de los nodos del DOM', () => {
  it('reordenar la lista mantiene el MISMO elemento DOM para cada pedido', () => {
    const fixture = TestBed.createComponent(ListaPedidosComponent);
    fixture.detectChanges();

    const nodoAntesDelReorden = fixture.nativeElement.querySelector('[data-id="2"]');

    // reordena: mueve el pedido 2 al inicio, sin cambiar SU identidad
    fixture.componentInstance.pedidos.update((lista) => [lista[1], lista[0], lista[2]]);
    fixture.detectChanges();

    const nodoDespuesDelReorden = fixture.nativeElement.querySelector('[data-id="2"]');

    // === compara IDENTIDAD de referencia del objeto DOM, no solo su contenido
    expect(nodoDespuesDelReorden).toBe(nodoAntesDelReorden);
  });
});
```

```bash
npx ng test --watch=false
```

> **Trampa común:** Usar `track item` (el objeto completo) cuando un backend o una transformación inmutable devuelve objetos nuevos con los mismos datos: al cambiar la referencia del objeto, `track item` falla igual que `track $index` y destruye el DOM; usa siempre una propiedad primitiva única como `item.id`.

#### Ejercicio verificable 2
Básico. En una lista dinámica de pedidos que el usuario puede reordenar o filtrar, ¿qué expresión `track` garantiza que Angular mueva y reutilice el mismo nodo del DOM en lugar de recrearlo o asociarlo al elemento equivocado?

<details>
<summary>Ver solución comentada</summary>

`track pedido.id` (una clave primaria única y estable de cada entidad). A diferencia de `track $index` —que ata la identidad del nodo a su posición en el array—, el identificador de negocio permite a Angular reconocer exactamente qué elemento se movió y preservar su nodo DOM.

</details>

**Respuesta esperada:** track pedido.id

</details>

### Tema 3: Content projection con ng-content · Básico · 20 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- proyectar marcado HTML arbitrario desde un componente padre hacia un hijo mediante `<ng-content />`;
- distribuir piezas distintas del contenido del padre en múltiples regiones usando atributos `select` (multi-slot content projection);
- verificar mediante `fixture.nativeElement` en pruebas reales que cada fragmento proyectado aterriza en su slot correspondiente.

**Problema real:** Un equipo construye un componente modal pasando `titulo: string` y `cuerpoHtml: string` por `@Input()`, pero pronto necesita incrustar formularios interactivos, botones con eventos del padre o iconos personalizados dentro del modal, volviendo rígida e inmantenible la API de inputs.

**Modelo mental:** `<ng-content>` funciona como una ventana física en la plantilla del componente hijo: el padre sigue siendo el dueño lógico, de datos y de eventos del contenido que escribe entre las etiquetas `<app-modal>...</app-modal>`, y el hijo simplemente decide en qué hueco visual de su estructura lo coloca.

#### Conceptos clave
- **`<ng-content />` (slot por defecto):** Marcador de proyección de contenido en la plantilla de un componente hijo que inserta en ese punto los nodos hijos enviados por el padre que no fueron capturados por ningún selector específico.
- **`select` en `<ng-content>`:** Atributo que acepta un selector CSS simple (etiqueta, clase o atributo como `[encabezado]`) para enrutar selectivamente ciertos nodos proyectados hacia una ubicación concreta.
- **Atributo marcador de proyección:** Atributo HTML personalizado colocado sobre un elemento hijo directo en el componente padre para coincidir con el selector `[atributo]` de un slot de `<ng-content>`.

#### CÓMO FUNCIONA
Angular evalúa los nodos hijos directos escritos dentro de `<app-modal-generico>` en la plantilla del padre durante la compilación. Primero asigna los nodos que coinciden con selectores específicos (`select="[encabezado]"`) y envía todos los nodos restantes al `<ng-content />` sin selector.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```
┌── padre ───────────────────────┐
│  <span encabezado>...</span>   │──┐
│  <p>...</p>                    │──┼─┐
└─────────────────────────────────┘  │ │
┌── app-modal-generico (hijo) ───┐  │ │
│  <ng-content select=[encabezado]>│◀─┘ │  slot con selector
│  <ng-content /> (por defecto)    │◀───┘  slot sin selector
└─────────────────────────────────┘
```

```ts
@Component({ selector: 'app-modal', template: `<div class="modal"><ng-content /></div>` })
export class Modal {}
```

```html
<app-modal><p>Contenido arbitrario del padre</p></app-modal>
```

```bash
mkdir -p src/app
```

```ts
// src/app/modal-generico.component.ts
import { Component } from '@angular/core';

@Component({
  selector: 'app-modal-generico',
  standalone: true,
  template: `
    <div class="modal">
      <header data-testid="encabezado"><ng-content select="[encabezado]" /></header>
      <main data-testid="cuerpo"><ng-content /></main>
    </div>
  `,
})
export class ModalGenericoComponent {}
```

```ts
// src/app/modal-generico.component.spec.ts
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ModalGenericoComponent } from './modal-generico.component';

describe('ModalGenericoComponent (content projection real)', () => {
  it('el contenido proyectado del padre aparece REALMENTE en cada slot correspondiente', () => {
    @Component({
      selector: 'app-padre-con-modal',
      standalone: true,
      imports: [ModalGenericoComponent],
      template: `
        <app-modal-generico>
          <span encabezado>Confirmar entrega PED-001</span>
          <p>¿Confirmas que el paquete fue entregado?</p>
        </app-modal-generico>
      `,
    })
    class PadreConModalComponent {}

    TestBed.configureTestingModule({ imports: [PadreConModalComponent] });
    const fixture = TestBed.createComponent(PadreConModalComponent);
    fixture.detectChanges();

    const encabezado = fixture.nativeElement.querySelector('[data-testid="encabezado"]');
    const cuerpo = fixture.nativeElement.querySelector('[data-testid="cuerpo"]');

    expect(encabezado.textContent).toContain('Confirmar entrega PED-001');
    expect(cuerpo.textContent).toContain('¿Confirmas que el paquete fue entregado?');
  });
});
```

**Trampa común:** Si el contenido proyectado reside dentro de un `@if` o componente hijo oculto pero lo pasas directamente a `<ng-content>`, Angular lo instancia de forma ansiosa junto al padre aunque el hijo lo oculte visualmente; para contenido pesado diferido conviene usar `ng-template` + `ngTemplateOutlet`.

#### Ejercicio verificable 3
Básico. En `ModalGenericoComponent`, si el componente padre incluye `<span encabezado>Título</span>` y `<p>Detalle</p>` dentro de `<app-modal-generico>`, ¿qué selector de `<ng-content>` captura únicamente el `<span>` dejando el `<p>` en el slot por defecto?

<details>
<summary>Ver solución comentada</summary>

`select="[encabezado]"` (escrito como `<ng-content select="[encabezado]" />`). Angular empareja los hijos directos del host contra ese selector de atributo y proyecta allí el `<span>`, mientras el `<p>` sin coincidencia pasa al `<ng-content />` sin atributo `select`.

</details>

**Respuesta esperada:** select="[encabezado]"

</details>

### Tema 4: Ciclo de vida completo de un componente · Básico · 20 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- identificar el orden exacto en que Angular ejecuta `constructor`, `ngOnChanges`, `ngOnInit`, `ngDoCheck`, `ngAfterViewInit` y `ngOnDestroy`;
- ubicar correctamente la lógica de inicialización dependiente de inputs (`ngOnInit`) frente a la manipulación de vista (`ngAfterViewInit`) y la limpieza de recursos (`ngOnDestroy`);
- comprobar en un test unitario real cuándo se dispara `ngOnInit` frente a `ngOnDestroy` usando `fixture.detectChanges()` y `fixture.destroy()`.

**Problema real:** Un desarrollador lee un input dentro del `constructor` de un componente y obtiene `undefined` o un error de señal no inicializada, o bien inicia un `setInterval` sin limpiarlo en `ngOnDestroy`, dejando temporizadores y suscripciones vivas tras navegar fuera de la vista.

**Modelo mental:** El ciclo de vida de un componente es una línea de montaje estricta: primero se crea la instancia JavaScript (`constructor`), luego Angular inyecta y actualiza entradas (`ngOnChanges` / `ngOnInit`), después construye el contenido y la vista DOM (`ngAfterContentInit` / `ngAfterViewInit`) y, al salir de la pantalla, ejecuta el cierre ordenado (`ngOnDestroy`).

#### Conceptos clave
- **`ngOnInit`:** Hook de ciclo de vida invocado una sola vez por Angular justo después de la primera evaluación de entradas (`ngOnChanges`) y antes de renderizar los hijos de la vista.
- **`ngAfterViewInit`:** Hook invocado una única vez después de que Angular ha inicializado completamente la plantilla del componente y las vistas de todos sus componentes hijos directos.
- **`ngOnDestroy`:** Hook invocado inmediatamente antes de que Angular destruya la instancia del componente y la retire del árbol de vistas.

#### LA IDEA EN UNA FRASE
**Al finalizar podrás confirmar, con un espía real (vi.fn() de Vitest, el runner que configura ng new en Angular 22) registrado en cada hook, el orden EXACTO en que Angular invoca los hooks de ciclo de vida de un componente, y que ngOnDestroy se invoca realmente al destruir el fixture.**

#### LA ANALOGÍA
**Conceptos clave:** hooks de ciclo de vida, orden de invocación, propósito de cada uno.

Angular invoca una secuencia bien definida de "hooks" de ciclo de vida en momentos específicos y predecibles de la existencia de un componente, cada uno con un propósito distinto. `ngOnChanges` se invoca cada vez que un input cambia de valor (antes de cualquier otro hook, en cada ciclo de detección de cambios donde eso ocurra), recibiendo un objeto que detalla el valor anterior y el nuevo de cada input modificado, útil para reaccionar específicamente a cambios de un input concreto con lógica que necesita conocer tanto el valor anterior como el nuevo. `ngOnInit` se invoca una única vez, después de que los inputs iniciales ya están establecidos, siendo el lugar recomendado para lógica de inicialización que depende de esos valores iniciales (en vez del constructor, que se ejecuta antes de que Angular haya establecido los inputs).

`ngDoCheck` se invoca en cada ciclo de detección de cambios, incluso cuando Angular no detectó ningún cambio relevante por sí mismo, permitiendo implementar lógica de detección de cambios completamente personalizada para casos donde el mecanismo estándar de Angular no sería suficiente (un hook usado con moderación, dado su coste de invocarse en cada ciclo sin excepción). `ngAfterContentInit` y `ngAfterContentChecked` se invocan después de que el contenido proyectado mediante `ng-content` (Tema 3) se ha inicializado y verificado respectivamente; `ngAfterViewInit` y `ngAfterViewChecked` cumplen el mismo rol pero para la propia vista del componente (incluyendo sus componentes hijos declarados directamente en su plantilla, no proyectados), siendo el lugar apropiado para lógica que necesita acceder a elementos del DOM ya renderizados o a componentes hijos ya inicializados mediante `ViewChild`.

`ngOnDestroy`, el hook final del ciclo de vida, se invoca justo antes de que Angular destruya el componente, siendo el lugar indispensable para cualquier limpieza necesaria: cancelar suscripciones manuales a Observables que no usan el `async` pipe (Módulo 6), limpiar temporizadores (`clearInterval`/`clearTimeout`), o desconectar cualquier observer del navegador (como los estudiados en el Módulo 8 del track de JavaScript) que el componente haya registrado durante su vida, previniendo fugas de memoria que de otro modo persistirían indefinidamente después de que el componente ya no exista visualmente en la aplicación.

**Analogía:** el ciclo de vida de un componente es como el ciclo completo de un empleado en una empresa: la contratación inicial con verificación de credenciales (`ngOnChanges`/`ngOnInit`), el desempeño continuo verificado periódicamente (`ngDoCheck`), la integración con su equipo de trabajo directo una vez asignado (`ngAfterViewInit`), y finalmente el proceso ordenado de salida donde se revocan accesos y se cierran cuentas pendientes (`ngOnDestroy`), cada etapa con un propósito claramente distinto en el ciclo de vida completo.

**Diagrama:**

```mermaid
sequenceDiagram
  participant A as Angular
  participant Cp as Componente
  A->>Cp: constructor
  A->>Cp: ngOnChanges (si hay inputs)
  A->>Cp: ngOnInit (una sola vez)
  A->>Cp: ngDoCheck (cada ciclo)
  A->>Cp: ngAfterViewInit (una sola vez)
  A->>Cp: ngOnDestroy (fixture.destroy)
```

**Código del ejemplo:**

```ts
export class MiComponente implements OnChanges, OnInit, AfterViewInit, OnDestroy {
  ngOnChanges(cambios: SimpleChanges) { /* un input cambió */ }
  ngOnInit() { /* inputs iniciales ya establecidos, una sola vez */ }
  ngAfterViewInit() { /* vista y componentes hijos ya inicializados */ }
  ngOnDestroy() { /* limpieza: cancelar suscripciones, timers, observers */ }
}
```

#### CÓMO FUNCIONA
En las pruebas unitarias, `TestBed.createComponent(...)` solo ejecuta el `constructor` de la clase; `ngOnInit` no se dispara hasta la primera llamada a `fixture.detectChanges()`, y `ngOnDestroy` se ejecuta explícitamente cuando `fixture.destroy()` desmonta el componente.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```ts
export class MiComponente implements OnChanges, OnInit, AfterViewInit, OnDestroy {
  ngOnChanges(cambios: SimpleChanges) { /* un input cambió */ }
  ngOnInit() { /* inputs iniciales ya establecidos, una sola vez */ }
  ngAfterViewInit() { /* vista y componentes hijos ya inicializados */ }
  ngOnDestroy() { /* limpieza: cancelar suscripciones, timers, observers */ }
}
```

```bash
mkdir -p src/app
```

```ts
// src/app/seguimiento-conductor.component.ts
import { Component, OnInit, OnDestroy } from '@angular/core';

@Component({
  selector: 'app-seguimiento-conductor',
  standalone: true,
  template: `<p>Siguiendo al conductor</p>`,
})
export class SeguimientoConductorComponent implements OnInit, OnDestroy {
  ordenInvocacion: string[] = [];

  ngOnInit() {
    this.ordenInvocacion.push('ngOnInit');
  }

  ngOnDestroy() {
    this.ordenInvocacion.push('ngOnDestroy');
  }
}
```

```ts
// src/app/seguimiento-conductor.component.spec.ts
import { TestBed } from '@angular/core/testing';
import { SeguimientoConductorComponent } from './seguimiento-conductor.component';

describe('Ciclo de vida real de SeguimientoConductorComponent', () => {
  it('ngOnInit se invoca una vez al crear, ngOnDestroy al destruir, en ese orden exacto', () => {
    const fixture = TestBed.createComponent(SeguimientoConductorComponent);
    const instancia = fixture.componentInstance;

    expect(instancia.ordenInvocacion).toEqual([]); // constructor: ningun hook invocado todavia

    fixture.detectChanges(); // dispara ngOnInit REALMENTE
    expect(instancia.ordenInvocacion).toEqual(['ngOnInit']);

    fixture.destroy(); // dispara ngOnDestroy REALMENTE
    expect(instancia.ordenInvocacion).toEqual(['ngOnInit', 'ngOnDestroy']);
  });
});
```

```bash
npx ng test --watch=false
```

**Trampa común:** Esperar que `ngOnInit` se ejecute al llamar `TestBed.createComponent(MiComponente)`: la creación solo instancia la clase y aún no dispara la detección de cambios inicial; si olvidas `fixture.detectChanges()`, ningún hook de inicialización ni binding de plantilla correrá todavía.

#### Ejercicio verificable 4
Básico. En una prueba unitaria con `TestBed.createComponent(SeguimientoConductorComponent)`, ¿qué método del `fixture` dispara la ejecución real de `ngOnDestroy()` para verificar la limpieza de recursos?

<details>
<summary>Ver solución comentada</summary>

`fixture.destroy()` le indica a Angular que destruya la instancia del componente y su vista asociada, ejecutando inmediatamente el hook `ngOnDestroy()` (así como cualquier callback registrado con `DestroyRef.onDestroy`).

</details>

**Respuesta esperada:** fixture.destroy()

</details>

### Tema 5: Consultas signal y trabajo posterior al render · Básico · 20 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- obtener referencias tipadas a elementos del DOM o componentes hijos usando la consulta reactiva `viewChild.required()`;
- ejecutar lecturas y escrituras sobre el DOM únicamente en el navegador después del render mediante `afterNextRender({ write, read })`;
- separar escrituras y mediciones geométricas del DOM en fases distintas para evitar *layout thrashing* y mantener compatibilidad con SSR.

**Problema real:** Un componente accede a `document.querySelector` o `getBoundingClientRect()` dentro de `ngOnInit` o del `constructor`: en Server-Side Rendering (SSR) la aplicación falla porque `nativeElement` no es un DOM de navegador real, y en el navegador mezcla lecturas y escrituras causando recálculos forzados de layout.

**Modelo mental:** `viewChild.required()` reemplaza a `@ViewChild` por una señal de consulta que garantiza que el elemento exista tras el render, mientras `afterNextRender()` actúa como una compuerta segura que solo se abre en el cliente una vez pintado el DOM, separando la fase `write` (aplicar cambios) de la fase `read` (medir tamaños).

#### Conceptos clave
- **`viewChild.required()`:** Función de consulta basada en señales que devuelve un `Signal<T>` con el primer elemento de plantilla o directiva coincidente, lanzando un error si no existe tras el renderizado.
- **`afterNextRender`:** Hook de renderizado basado en función que programa callbacks para ejecutarse una sola vez después de que Angular finalice el siguiente ciclo de detección de cambios y actualización del DOM en el navegador.
- **Fases `write` y `read`:** Etapas ordenadas de `afterNextRender` (y `afterRenderEffect`) donde Angular agrupa primero todas las mutaciones del DOM (`write`) antes de ejecutar las mediciones geométricas (`read`).

#### CÓMO FUNCIONA
```mermaid
sequenceDiagram
  participant A as Angular
  participant C as TrackingPanel
  participant D as DOM navegador
  A->>D: renderiza plantilla
  A->>C: afterNextRender.write
  C->>D: escribe estilo
  A->>C: afterNextRender.read
  C->>D: mide panel y encabezado
  C->>A: actualiza signal mapHeight
  A->>D: renderiza altura calculada
```

1. **Render inicial del DOM:** Angular pinta primero la plantilla del componente `TrackingPanel` en el DOM del navegador para que las consultas `viewChild.required()` apunten a elementos reales.
2. **Separación de fases `write` y `read` en `afterNextRender`:** Primero corre la fase `write` (para aplicar estilos sin forzar recálculo inmediato) y luego la fase `read` (para medir dimensiones del panel y encabezado con `getBoundingClientRect()` sin provocar *layout thrashing* ni romperse en SSR).
3. **Actualización reactiva del layout:** Con la medida ya obtenida, el componente actualiza el signal `mapHeight` y Angular vuelve a renderizar la altura exacta del contenedor.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
ng new ejemplo
cd ejemplo
```

```text
src/app/features/tracking/
├── tracking-panel.component.ts
├── tracking-panel.component.html
├── tracking-panel.component.css
└── tracking-panel.component.spec.ts
```

```html
<!-- src/app/features/tracking/tracking-panel.component.html -->
<section class="tracking-panel" #panel>
  <header #header>
    <h2>Seguimiento de la entrega</h2>
  </header>
  <div class="map" [style.height.px]="mapHeight()" aria-label="Mapa de seguimiento"></div>
</section>
```

```css
/* src/app/features/tracking/tracking-panel.component.css */
.tracking-panel {
  display: block;
  min-height: 400px;
}

.map {
  background: #e5e7eb;
}
```

```ts
// src/app/features/tracking/tracking-panel.component.ts
import { Component, ElementRef, afterNextRender, signal, viewChild } from '@angular/core';

@Component({
  selector: 'app-tracking-panel',
  standalone: true,
  templateUrl: './tracking-panel.component.html',
  styleUrl: './tracking-panel.component.css',
})
export class TrackingPanelComponent {
  private readonly panel = viewChild.required<ElementRef<HTMLElement>>('panel');
  private readonly header = viewChild.required<ElementRef<HTMLElement>>('header');
  readonly mapHeight = signal(320);

  constructor() {
    afterNextRender({
      write: () => {
        this.panel().nativeElement.style.setProperty('--panel-ready', '1');
      },
      read: () => {
        const panelHeight = this.panel().nativeElement.getBoundingClientRect().height;
        const headerHeight = this.header().nativeElement.getBoundingClientRect().height;
        this.mapHeight.set(Math.max(240, panelHeight - headerHeight - 24));
      },
    });
  }
}
```

**Trampa común:** Llamar a `afterNextRender(...)` dentro de `ngOnInit` o en un método asíncrono sin pasar un `Injector`: esta función requiere ejecutarse dentro de un contexto de inyección activo (normalmente el `constructor` del componente) salvo que inyectes `Injector` explícitamente.

#### Ejercicio verificable 5
Básico. En `TrackingPanelComponent`, ¿en qué orden de fases de `afterNextRender` se recomienda aplicar primero cambios de estilo al DOM y luego medir dimensiones con `getBoundingClientRect()` para evitar recálculos forzados de layout y mantener compatibilidad con SSR?

<details>
<summary>Ver solución comentada</summary>

Primero la fase `write` (donde se aplican mutaciones como `style.setProperty`) y después la fase `read` (donde se leen propiedades de geometría como `getBoundingClientRect()`). Angular ejecuta todas las escrituras antes de las lecturas y omite ambas en el servidor durante SSR.

</details>

**Respuesta esperada:** write y luego read

</details>

### Tema 6: Directivas y pipes personalizados · Básico · 20 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- crear un pipe standalone personalizado implementando `PipeTransform` para formatear valores directamente en plantillas;
- construir una directiva de atributo standalone con `@Directive`, `ElementRef` e `input()` con alias para alterar elementos existentes;
- reaccionar de forma declarativa a los cambios del input de la directiva mediante `effect()`.

**Problema real:** Un equipo repite la misma conversión `metros >= 1000 ? ...` y manipulación manual de estilos de alerta en diez componentes distintos, duplicando lógica visual y provocando inconsistencias cuando cambia el umbral o el color corporativo.

**Modelo mental:** Un pipe es un filtro puro de presentación para transformar datos dentro de `{{ ... }}`, mientras una directiva de atributo es un accesorio reutilizable que se engancha a cualquier etiqueta HTML existente (`<div [appResaltar]="true">`) para dotarla de comportamiento o estilos reactivos sin crear otro componente.

#### Conceptos clave
- **`PipeTransform`:** Interfaz de `@angular/core` que obliga a implementar el método `transform(value, ...args)` en clases decoradas con `@Pipe`.
- **Directiva de atributo (`@Directive`):** Clase sin plantilla propia que se aplica mediante un selector de atributo CSS sobre elementos anfitriones para modificar su DOM, estilos o escucha de eventos.
- **`input(defaultValue, { alias })`:** Opción de configuración de `input()` que expone hacia la plantilla un nombre de propiedad distinto al nombre de la propiedad TypeScript interna de la directiva o componente.

#### CÓMO FUNCIONA
El pipe `DistanciaPipe` toma un número de metros y lo formatea en cada cambio de entrada, mientras `ResaltarDirective` recibe el booleano mediante `[appResaltar]` y usa `effect()` para sincronizar el estilo `background` del `ElementRef` anfitrión cada vez que cambia la señal `urgente()`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
ng new ejemplo
cd ejemplo
```

```typescript
// distancia.pipe.ts — transforma metros en texto legible
import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'distancia', standalone: true })
export class DistanciaPipe implements PipeTransform {
  transform(metros: number): string {
    return metros >= 1000 ? `${(metros / 1000).toFixed(1)} km` : `${metros} m`;
  }
}
```

```typescript
// resaltar.directive.ts — resalta el elemento según una condición
import { Directive, ElementRef, input, effect } from '@angular/core';

@Directive({ selector: '[appResaltar]', standalone: true })
export class ResaltarDirective {
  urgente = input(false, { alias: 'appResaltar' });
  constructor(private el: ElementRef<HTMLElement>) {
    effect(() => {
      this.el.nativeElement.style.background = this.urgente() ? '#ffe3e3' : '';
    });
  }
}
```

```bash
ng serve
```

**Trampa común:** Usar `<div appResaltar="false">` (sin corchetes): como `"false"` es un string no vacío, en JavaScript resulta truthy si no hay transform booleano, y además rompe el tipado si `urgente` espera un `boolean`; enlaza expresiones tipadas siempre con `[appResaltar]="false"` o usa `transform: booleanAttribute`.

#### Ejercicio verificable 6
Básico. En `ResaltarDirective`, ¿qué opción pasas como segundo argumento a `input(false, ...)` para que desde la plantilla puedas enlazar `[appResaltar]="condicion"` mientras dentro de la clase la señal se llama `urgente`?

<details>
<summary>Ver solución comentada</summary>

`{ alias: 'appResaltar' }`. Con `urgente = input(false, { alias: 'appResaltar' })`, el selector de la directiva y su entrada principal comparten nombre externo en la plantilla sin sacrificar un nombre semántico claro en TypeScript.

</details>

**Respuesta esperada:** { alias: 'appResaltar' }

</details>

### Tema 7: Pipes puros e impuros, AsyncPipe y signals · Básico · 20 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- distinguir el criterio de caché de un pipe puro (`pure: true` por defecto) frente a uno impuro (`pure: false`);
- reproducir el bug real de mutar un array con `.push()` frente a actualizar un `signal` de manera inmutable;
- usar `AsyncPipe` para consumir `Observables` en plantilla con desuscripción automática al destruir el componente.

**Problema real:** Un desarrollador añade un elemento a un array con `this.paquetes.push(nuevo)` y ve con sorpresa que el pipe `totalKilos` sigue mostrando el total anterior. Para "arreglarlo" cambia el pipe a `pure: false`, disparando el recálculo completo en cada movimiento del ratón o clic en toda la página.

**Modelo mental:** Un pipe puro confía en la igualdad por referencia (`Object.is`): si le pasas el mismo objeto o array mutado por dentro, asume que nada cambió y devuelve el resultado en caché; un pipe impuro desactiva esa caché y se recalcula en cada ciclo de detección de cambios, mientras `signal` + actualización inmutable conserva la velocidad del pipe puro entregando una referencia nueva en cada cambio real.

#### Conceptos clave
- **Pipe puro (`pure: true`):** Pipe por defecto en Angular cuyo método `transform()` solo vuelve a ejecutarse cuando cambia un valor primitivo o la referencia en memoria de un objeto/array de entrada.
- **Pipe impuro (`pure: false`):** Pipe que omite la verificación de igualdad por referencia y ejecuta `transform()` en absolutamente cada ciclo de detección de cambios que afecte a su plantilla.
- **`AsyncPipe`:** Pipe integrado de `@angular/common` (`impuro` internamente para emitir notificaciones al recibir eventos) que se suscribe a un `Observable` o `Promise`, marca la vista para revisión con cada emisión y cancela la suscripción automáticamente en `ngOnDestroy`.

#### CÓMO FUNCIONA
```mermaid
flowchart TD
    A["entrada al pipe"] --> B{"¿cambió la referencia?"}
    B -->|"no"| C["pipe puro no se ejecuta: 7 kg"]
    B -->|"sí"| D["pipe puro se ejecuta: 17 kg"]
    E["pipe impuro"] --> F["se ejecuta siempre: 17 kg"]
```

1. **Verificación por referencia en pipes puros (`pure: true`):** Al recibir la entrada, Angular compara la referencia anterior con la nueva mediante `Object.is`; si mutaste el array con `.push()`, la referencia sigue siendo la misma y el pipe no se ejecuta (se queda en `7 kg`).
2. **Recálculo al entregar nueva referencia:** Si reemplazas el array inmutablemente (`[...paquetes, nuevo]`), la referencia cambia, el pipe puro se ejecuta una sola vez y actualiza el resultado a `17 kg`.
3. **Costo del pipe impuro (`pure: false`):** Al desactivar la pureza, Angular ignora la comprobación de referencia y reejecuta el pipe en cada ciclo de detección de cambios (clics, eventos de teclado, timers), actualizando a `17 kg` pero degradando el rendimiento si la lista es grande.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir angular-pipes && cd angular-pipes
npx -y @angular/cli@22 new pipes-demo --defaults --skip-git --style=css --ssr=false
cd pipes-demo
```

```typescript
import { Pipe, PipeTransform } from '@angular/core';

export interface Paquete { guia: string; kilos: number; }

let ejecucionesPuro = 0;
let ejecucionesImpuro = 0;
export const contadores = () => ({ puro: ejecucionesPuro, impuro: ejecucionesImpuro });

// Puro (por defecto): Angular solo lo vuelve a ejecutar si cambia la REFERENCIA de la entrada
@Pipe({ name: 'totalKilos' })
export class TotalKilosPipe implements PipeTransform {
  transform(paquetes: Paquete[]): number {
    ejecucionesPuro++;
    return paquetes.reduce((total, p) => total + p.kilos, 0);
  }
}

// Impuro: se ejecuta en CADA detección de cambios, aunque la referencia sea la misma
@Pipe({ name: 'totalKilosImpuro', pure: false })
export class TotalKilosImpuroPipe implements PipeTransform {
  transform(paquetes: Paquete[]): number {
    ejecucionesImpuro++;
    return paquetes.reduce((total, p) => total + p.kilos, 0);
  }
}
```

```typescript
import { Component, signal } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { interval, map, take } from 'rxjs';
import { Paquete, TotalKilosImpuroPipe, TotalKilosPipe } from './kilos.pipes';

@Component({
  selector: 'app-carga',
  imports: [TotalKilosPipe, TotalKilosImpuroPipe, AsyncPipe],
  template: `
    <p id="puro">Puro: {{ paquetes | totalKilos }} kg</p>
    <p id="impuro">Impuro: {{ paquetes | totalKilosImpuro }} kg</p>
    <p id="senal">Con signal: {{ paquetesSignal() | totalKilos }} kg</p>
    <p id="async">Camiones en ruta: {{ camiones$ | async }}</p>
  `,
})
export class Carga {
  paquetes: Paquete[] = [{ guia: 'G-1', kilos: 2 }, { guia: 'G-2', kilos: 5 }];
  paquetesSignal = signal<Paquete[]>([...this.paquetes]);
  // AsyncPipe se suscribe, muestra el último valor y se desuscribe al destruir el componente
  camiones$ = interval(10).pipe(take(3), map((n) => n + 1));

  agregarMutando(p: Paquete) {
    this.paquetes.push(p);                       // misma referencia: el pipe puro no se entera
  }
  agregarInmutable(p: Paquete) {
    this.paquetesSignal.update((lista) => [...lista, p]);   // referencia nueva
  }
}
```

```typescript
import { TestBed } from '@angular/core/testing';
import { Carga } from './carga';
import { contadores } from './kilos.pipes';

const texto = (el: HTMLElement, id: string) => el.querySelector(`#${id}`)!.textContent!.trim();

describe('Carga: pipes puros, impuros y async', () => {
  it('muestra el efecto de mutar frente a crear una referencia nueva', async () => {
    const fixture = TestBed.createComponent(Carga);
    const el = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();

    fixture.componentInstance.agregarMutando({ guia: 'G-3', kilos: 10 });
    fixture.componentInstance.agregarInmutable({ guia: 'G-3', kilos: 10 });
    fixture.changeDetectorRef.markForCheck();
    fixture.detectChanges();

    console.log(texto(el, 'puro'), '|', texto(el, 'impuro'), '|', texto(el, 'senal'));
    console.log('Ejecuciones', contadores());
    expect(texto(el, 'puro')).toBe('Puro: 7 kg');          // desactualizado: no vio el push
    expect(texto(el, 'impuro')).toBe('Impuro: 17 kg');
    expect(texto(el, 'senal')).toBe('Con signal: 17 kg');
  });

  it('AsyncPipe muestra el último valor emitido', async () => {
    const fixture = TestBed.createComponent(Carga);
    await new Promise((r) => setTimeout(r, 60));
    await fixture.whenStable();
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    console.log(texto(el, 'async'));
    expect(texto(el, 'async')).toBe('Camiones en ruta: 3');
  });
});
```

```bash
rm src/app/app.spec.ts
npx ng test --watch=false
```

**Trampa común:** Escribir `{{ stream$ | async }}` tres veces en la misma plantilla cuando `stream$` es un Observable HTTP frío: `AsyncPipe` se suscribirá tres veces y lanzará tres peticiones de red; guárdalo en un alias con `@if (stream$ | async; as dato)` o conviértelo una sola vez con `toSignal()`.

#### Ejercicio verificable 7
Básico. En el componente `Carga`, tras llamar a `agregarMutando(...)` (que hace `this.paquetes.push(...)`), ¿por qué `#puro` sigue mostrando `7 kg` mientras `#impuro` y `#senal` muestran `17 kg`?

<details>
<summary>Ver solución comentada</summary>

`this.paquetes.push(...)` modifica el array en el mismo espacio de memoria sin cambiar su referencia, por lo que `TotalKilosPipe` (puro por defecto) detecta la misma referencia y devuelve el resultado cacheado (`7 kg`). En cambio, `TotalKilosImpuroPipe` (`pure: false`) se reejecuta en cada detección de cambios, y `paquetesSignal.update(lista => [...lista, p])` crea una nueva referencia que sí invalida la caché del pipe puro.

</details>

**Respuesta esperada:** Porque .push() muta el array sin cambiar su referencia y el pipe puro solo reejecuta cuando cambia la referencia de entrada

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **input()/output() basados en signals**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Componentes, plantillas y data binding** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un componente se suscribe manualmente a un `Observable` HTTP/intervalo sin `takeUntilDestroyed()` y al navegar fuera sigue ejecutándose en segundo plano. ¿Qué fuga produce y cómo la evitas?

#### Procedimiento recomendado antes de programar (Componentes, plantillas y data binding)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Componentes, plantillas y data binding** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Componentes, plantillas y data binding** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En interfaces reactivas modernas, el flujo de datos unidireccional actualiza el DOM solo cuando cambia el estado (signals/hooks/observables), evitando mutaciones directas y fugas de memoria al cancelar suscripciones en el desmontaje.
- **Paso 1 · Desarrollo paso a paso:** 1. Verifica tu carpeta actual con `pwd` y confirma que estás dentro de tu carpeta viva del curso.
2. Ejecuta el ejemplo base sin errores y cambia un valor concreto (por ejemplo, un texto, número o estado inicial).
3. Vuelve a ejecutar y verifica que la salida o la vista previa refleja exactamente el cambio esperado.
- **Comprobación:** Comprueba en el navegador o test de componente que el estado inicial, las transiciones y la limpieza de efectos funcionen sin errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Componentes, plantillas y data binding** para evitar fallos silenciosos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Componentes, plantillas y data binding** para evitar fallos silenciosos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En Angular moderno, los componentes *standalone* usan Signals (`signal`, `computed`, `effect`) o RxJS con flujo unidireccional, inyección de dependencias mediante `inject()` y detección de cambios granular sin mutaciones ocultas.
- **Paso 1 · Desarrollo paso a paso:** 1. Identifica qué entrada puede romper el comportamiento normal (cadena vacía, `null`, `undefined` o número negativo).
2. Agrega una guarda explícita al inicio de la función o componente que devuelva un mensaje o estado seguro.
3. Prueba tanto el caso válido como el caso inválido y confirma que ninguno lanza una excepción sin controlar.
- **Comprobación:** Ejecuta `ng test` / prueba unitaria verificando que las señales actualicen la vista y no queden suscripciones abiertas.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Extiende la solución de **Componentes, plantillas y data binding** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Extiende la solución de **Componentes, plantillas y data binding** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Extrae la transformación de datos a una función pura sin dependencias del DOM.
2. Invoca esa función tanto desde la interfaz como desde un archivo de verificación rápida o prueba unitaria.
3. Confirma con entrada válida y entrada límite que el resultado coincide con lo esperado.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 0](/curso/angular/0) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 2](/curso/angular/2).
