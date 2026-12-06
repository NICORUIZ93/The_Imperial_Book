# Módulo 1: Componentes, plantillas y data binding

Cada tema verifica su garantía con código real: el error genuino de Angular al faltar un input requerido, una comprobación real de identidad de nodos del DOM con `track`, contenido proyectado real verificado sobre `fixture.nativeElement`, y un espía real confirmando el orden exacto de los hooks de ciclo de vida.

> **De dónde venimos:** En el [Módulo 0: Fundamentos](/curso/angular/0) cerraste *Práctica verificable de Fundamentos*. Continúas trabajando dentro de tu misma carpeta viva `~/labs/angular/aurora-angular` (proyecto **Centro de control logístico Tienda Aurora (aurora-angular)**) para dar el siguiente paso lógico: **Componentes, plantillas y data binding**. Si abres una nueva terminal, sitúate primero con `cd ~/labs/angular/aurora-angular`.

## Aprende construyendo

### Tema 1: input()/output() basados en signals · Básico · 20 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- declarar propiedades de entrada obligatorias con `input.required<T>()` y eventos tipados con `output<T>()` usando señales;
- distinguir entre la verificación estática en tiempo de compilación (`NG8008` en plantilla) y la validación en tiempo de ejecución (`NG0950` al instanciar dinámicamente);
- probar componentes standalone con `TestBed.createComponent` y verificar la emisión real de eventos hacia el componente padre.

> **Problema real:** Con `@Input()` tradicional sin `required`, un desarrollador olvida pasar `[titulo]` al reutilizar `<app-tarjeta>` en otra vista; el componente renderiza vacío o lanza un `TypeError` silencioso en runtime mucho después, sin aviso claro del compilador.

> **Modelo mental:** `input.required<T>()` es un contrato sellado entre padre e hijo: en lugar de una propiedad mutable pasiva, el hijo expone una señal de solo lectura que exige su valor antes de la primera detección de cambios, mientras `output<T>()` actúa como un canal unidireccional de eventos sin necesidad de suscripciones manuales.

#### Glosario del tema

**`input.required<T>()`**
- **Definición técnica:** Función de señal de entrada introducida en Angular que declara un `InputSignal<T>` obligatorio sin valor por defecto, verificado estáticamente por el compilador de plantillas y en ejecución por el runtime.
- **En palabras sencillas:** Una entrada obligatoria que garantiza que el componente padre siempre entregue el dato antes de usarse.
- **Ejemplo:** `titulo = input.required<string>();` leído en plantilla como `{{ titulo() }}`.
- **Error típico:** Omitir los paréntesis en la plantilla (`{{ titulo }}` en lugar de `{{ titulo() }}`), imprimiendo la función en vez del valor de la señal.

**`output<T>()`**
- **Definición técnica:** Función de Angular que crea un `OutputEmitterRef<T>` ligero para emitir eventos hacia el componente padre sin depender de `EventEmitter` ni RxJS.
- **En palabras sencillas:** El altavoz tipado con el que el componente hijo avisa al padre que ocurrió una acción.
- **Ejemplo:** `seleccionar = output<void>();` disparado con `this.seleccionar.emit()`.
- **Error típico:** Intentar suscribirse manualmente o usar operadores RxJS directamente sobre `output()` como si fuera un `Subject`, cuando en su lugar debe enlazarse en plantilla o con `outputToObservable()` si se necesita un stream.

**Error `NG0950`**
- **Definición técnica:** Excepción de tiempo de ejecución lanzada por Angular cuando se lee un `input.required()` que nunca recibió valor (por ejemplo, al crear el componente con `TestBed.createComponent` o `ViewContainerRef.createComponent` sin `setInput`).
- **En palabras sencillas:** La alarma de Angular que frena el render cuando alguien crea un componente dinámicamente sin pasarle un dato obligatorio.
- **Ejemplo:** `fixture.componentRef.setInput('titulo', 'PED-001');` antes de `fixture.detectChanges()`.
- **Error típico:** Instanciar un componente con `input.required()` en un test sin `fixture.componentRef.setInput(...)` ni componente wrapper, provocando fallos inesperados al ejecutar `detectChanges()`.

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

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Centro de control logístico Tienda Aurora (aurora-angular)** · Carpeta viva `~/labs/angular/aurora-angular` · Estado previo: continúas sobre tu carpeta viva `~/labs/angular/aurora-angular` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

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

> **Problema real:** Un listado largo con inputs de usuario o foco activo usa `track $index`. Al insertar o reordenar un elemento al inicio de la lista, Angular destruye y recrea nodos o reasigna el estado DOM al índice equivocado, haciendo perder el foco del input o mezclando valores no controlados.

> **Modelo mental:** El bloque `@for` usa `track` como cédula de identidad de cada fila en el DOM: si el identificador sigue siendo el mismo tras reordenar el array, Angular solo mueve el nodo existente a su nueva posición en vez de destruirlo y reconstruirlo desde cero.

#### Glosario del tema

**Control de flujo nativo (`@if`, `@for`, `@switch`)**
- **Definición técnica:** Sintaxis integrada directamente en el compilador de plantillas de Angular que reemplaza a `CommonModule` (`*ngIf`, `*ngFor`, `*ngSwitch`) con mejor ergonomía, tipado estricto y menor sobrecarga en tiempo de ejecución.
- **En palabras sencillas:** Las instrucciones propias del HTML de Angular para mostrar, ocultar o repetir elementos sin tener que importar directivas extra.
- **Ejemplo:** `@if (tareas().length > 0) { ... } @else { <p>Sin tareas</p> }`.
- **Error típico:** Seguir importando `CommonModule` únicamente para usar `*ngIf` o `*ngFor` en componentes standalone modernos cuando el control de flujo nativo ya viene integrado.

**Expresión `track`**
- **Definición técnica:** Cláusula obligatoria dentro de `@for` que calcula una clave de reconciliación por cada ítem para decidir si un nodo del DOM se reutiliza, se mueve o se destruye entre ciclos de detección de cambios.
- **En palabras sencillas:** La etiqueta única que le dice a Angular qué elemento es cuál cuando la lista cambia de orden o tamaño.
- **Ejemplo:** `@for (pedido of pedidos(); track pedido.id) { ... }`.
- **Error típico:** Usar `track $index` por defecto en listas mutables, ordenables o filtrables, lo que obliga a Angular a recrear o desincronizar nodos cuando cambia la posición de los elementos.

**Bloque `@empty`**
- **Definición técnica:** Subbloque opcional acoplado directamente a `@for` que se renderiza automáticamente cuando la colección iterada tiene longitud cero o está vacía.
- **En palabras sencillas:** El mensaje de "lista vacía" pegado al propio bucle `@for` sin tener que envolver todo en un `@if`.
- **Ejemplo:** `@for (t of tareas(); track t.id) { ... } @empty { <p>No hay tareas</p> }`.
- **Error típico:** Envolver `@for` en un `@if (lista().length > 0)` redundante cuando solo se busca mostrar un estado vacío alternativo.

#### CÓMO FUNCIONA
En `@for (item of lista(); track clave)`, Angular exige `track` de manera obligatoria en compilación. Al evaluar la lista actualizada, compara las claves generadas: si la clave coincide con un elemento previo, conserva la instancia del componente y su nodo DOM asociado; si cambia, destruye la vista anterior y crea una nueva.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Centro de control logístico Tienda Aurora (aurora-angular)** · Carpeta viva `~/labs/angular/aurora-angular` · Estado previo: continúas sobre tu carpeta viva `~/labs/angular/aurora-angular` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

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

> **Problema real:** Un equipo construye un componente modal pasando `titulo: string` y `cuerpoHtml: string` por `@Input()`, pero pronto necesita incrustar formularios interactivos, botones con eventos del padre o iconos personalizados dentro del modal, volviendo rígida e inmantenible la API de inputs.

> **Modelo mental:** `<ng-content>` funciona como una ventana física en la plantilla del componente hijo: el padre sigue siendo el dueño lógico, de datos y de eventos del contenido que escribe entre las etiquetas `<app-modal>...</app-modal>`, y el hijo simplemente decide en qué hueco visual de su estructura lo coloca.

#### Glosario del tema

**`<ng-content />` (slot por defecto)**
- **Definición técnica:** Marcador de proyección de contenido en la plantilla de un componente hijo que inserta en ese punto los nodos hijos enviados por el padre que no fueron capturados por ningún selector específico.
- **En palabras sencillas:** El espacio reservado dentro de un componente contenedor donde cae el HTML que el padre le pasa por dentro.
- **Ejemplo:** `<main><ng-content /></main>` dentro de `app-modal-generico`.
- **Error típico:** Esperar que `<ng-content />` clone o repita el mismo contenido si se coloca dos veces en la plantilla; Angular solo proyecta cada nodo en un único slot coincidente.

**`select` en `<ng-content>`**
- **Definición técnica:** Atributo que acepta un selector CSS simple (etiqueta, clase o atributo como `[encabezado]`) para enrutar selectivamente ciertos nodos proyectados hacia una ubicación concreta.
- **En palabras sencillas:** Una etiqueta de dirección que separa el contenido del padre en distintos compartimentos (cabecera, cuerpo, pie).
- **Ejemplo:** `<ng-content select="[encabezado]" />` captura `<span encabezado>...</span>`.
- **Error típico:** Usar selectores complejos con combinadores descendientes o esperar que `select` busque dentro de componentes intermedios; solo evalúa los hijos directos del elemento anfitrión.

**Atributo marcador de proyección**
- **Definición técnica:** Atributo HTML personalizado colocado sobre un elemento hijo directo en el componente padre para coincidir con el selector `[atributo]` de un slot de `<ng-content>`.
- **En palabras sencillas:** La pegatina que pones en un bloque HTML del padre para indicar en qué hueco del hijo debe ubicarse.
- **Ejemplo:** `<span encabezado>Confirmar entrega</span>` emparejado con `select="[encabezado]"`.
- **Error típico:** Envolver ese elemento en otro `<div>` sin mover el atributo marcador al elemento raíz proyectado, haciendo que caiga en el slot por defecto en lugar del slot nombrado.

#### CÓMO FUNCIONA
Angular evalúa los nodos hijos directos escritos dentro de `<app-modal-generico>` en la plantilla del padre durante la compilación. Primero asigna los nodos que coinciden con selectores específicos (`select="[encabezado]"`) y envía todos los nodos restantes al `<ng-content />` sin selector.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Centro de control logístico Tienda Aurora (aurora-angular)** · Carpeta viva `~/labs/angular/aurora-angular` · Estado previo: continúas sobre tu carpeta viva `~/labs/angular/aurora-angular` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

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

> **Trampa común:** Si el contenido proyectado reside dentro de un `@if` o componente hijo oculto pero lo pasas directamente a `<ng-content>`, Angular lo instancia de forma ansiosa junto al padre aunque el hijo lo oculte visualmente; para contenido pesado diferido conviene usar `ng-template` + `ngTemplateOutlet`.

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

> **Problema real:** Un desarrollador lee un input dentro del `constructor` de un componente y obtiene `undefined` o un error de señal no inicializada, o bien inicia un `setInterval` sin limpiarlo en `ngOnDestroy`, dejando temporizadores y suscripciones vivas tras navegar fuera de la vista.

> **Modelo mental:** El ciclo de vida de un componente es una línea de montaje estricta: primero se crea la instancia JavaScript (`constructor`), luego Angular inyecta y actualiza entradas (`ngOnChanges` / `ngOnInit`), después construye el contenido y la vista DOM (`ngAfterContentInit` / `ngAfterViewInit`) y, al salir de la pantalla, ejecuta el cierre ordenado (`ngOnDestroy`).

#### Glosario del tema

**`ngOnInit`**
- **Definición técnica:** Hook de ciclo de vida invocado una sola vez por Angular justo después de la primera evaluación de entradas (`ngOnChanges`) y antes de renderizar los hijos de la vista.
- **En palabras sencillas:** El punto de arranque oficial donde el componente ya recibió sus datos iniciales y puede preparar su estado.
- **Ejemplo:** `ngOnInit() { this.ordenInvocacion.push('ngOnInit'); }`.
- **Error típico:** Colocar llamadas a servicios que dependen de inputs dentro del `constructor`, cuando las entradas vinculadas por plantilla todavía no han sido asignadas por Angular.

**`ngAfterViewInit`**
- **Definición técnica:** Hook invocado una única vez después de que Angular ha inicializado completamente la plantilla del componente y las vistas de todos sus componentes hijos directos.
- **En palabras sencillas:** El momento en que ya existen todos los elementos HTML propios del componente en el DOM.
- **Ejemplo:** Acceder a medidas o referencias locales de plantilla tras la primera renderización.
- **Error típico:** Mutar directamente una propiedad enlazada en la misma plantilla dentro de `ngAfterViewInit` sin planificación reactiva, disparando `NG0100` (*ExpressionChangedAfterItHasBeenCheckedError*) en modo desarrollo.

**`ngOnDestroy`**
- **Definición técnica:** Hook invocado inmediatamente antes de que Angular destruya la instancia del componente y la retire del árbol de vistas.
- **En palabras sencillas:** La rutina de cierre donde desconectas timers, listeners y suscripciones para evitar fugas de memoria.
- **Ejemplo:** `ngOnDestroy() { clearInterval(this.timerId); }`.
- **Error típico:** Suscribirse a Observables infinitos (`interval`, eventos globales) sin cancelar en `ngOnDestroy` ni usar `DestroyRef` / `takeUntilDestroyed()`.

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

> **Origen del ejemplo:** Proyecto **Centro de control logístico Tienda Aurora (aurora-angular)** · Carpeta viva `~/labs/angular/aurora-angular` · Estado previo: continúas sobre tu carpeta viva `~/labs/angular/aurora-angular` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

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

> **Trampa común:** Esperar que `ngOnInit` se ejecute al llamar `TestBed.createComponent(MiComponente)`: la creación solo instancia la clase y aún no dispara la detección de cambios inicial; si olvidas `fixture.detectChanges()`, ningún hook de inicialización ni binding de plantilla correrá todavía.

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

> **Problema real:** Un componente accede a `document.querySelector` o `getBoundingClientRect()` dentro de `ngOnInit` o del `constructor`: en Server-Side Rendering (SSR) la aplicación falla porque `nativeElement` no es un DOM de navegador real, y en el navegador mezcla lecturas y escrituras causando recálculos forzados de layout.

> **Modelo mental:** `viewChild.required()` reemplaza a `@ViewChild` por una señal de consulta que garantiza que el elemento exista tras el render, mientras `afterNextRender()` actúa como una compuerta segura que solo se abre en el cliente una vez pintado el DOM, separando la fase `write` (aplicar cambios) de la fase `read` (medir tamaños).

#### Glosario del tema

**`viewChild.required()`**
- **Definición técnica:** Función de consulta basada en señales que devuelve un `Signal<T>` con el primer elemento de plantilla o directiva coincidente, lanzando un error si no existe tras el renderizado.
- **En palabras sencillas:** Una referencia reactiva obligatoria a un elemento HTML marcado con `#nombre` dentro de la propia plantilla del componente.
- **Ejemplo:** `private readonly panel = viewChild.required<ElementRef<HTMLElement>>('panel');`.
- **Error típico:** Intentar leer `this.panel()` dentro del `constructor` fuera de un callback posterior al render (`afterNextRender` o `effect`), cuando la vista aún no ha sido creada.

**`afterNextRender`**
- **Definición técnica:** Hook de renderizado basado en función que programa callbacks para ejecutarse una sola vez después de que Angular finalice el siguiente ciclo de detección de cambios y actualización del DOM en el navegador.
- **En palabras sencillas:** La orden para ejecutar código que toca o mide el HTML real justo cuando termina de dibujarse en pantalla, y nunca en el servidor SSR.
- **Ejemplo:** `afterNextRender({ write: () => ..., read: () => ... });` registrado en el `constructor`.
- **Error típico:** Usar `ngAfterViewInit` para inicializar librerías de mapas o gráficos que usan `window` o `Canvas` en proyectos con SSR activo, provocando errores en el servidor al renderizar.

**Fases `write` y `read`**
- **Definición técnica:** Etapas ordenadas de `afterNextRender` (y `afterRenderEffect`) donde Angular agrupa primero todas las mutaciones del DOM (`write`) antes de ejecutar las mediciones geométricas (`read`).
- **En palabras sencillas:** Primero pintar todos los cambios y después medir alturas o anchos, evitando que el navegador tenga que recalcular la página una y otra vez.
- **Ejemplo:** Escribir `--panel-ready` en `write` y llamar `getBoundingClientRect().height` en `read`.
- **Error típico:** Modificar estilos y medir `offsetHeight` dentro del mismo callback sin separar fases, provocando *forced synchronous layout*.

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

> **Origen del ejemplo:** Proyecto **Centro de control logístico Tienda Aurora (aurora-angular)** · Carpeta viva `~/labs/angular/aurora-angular` · Estado previo: continúas sobre tu carpeta viva `~/labs/angular/aurora-angular` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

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

> **Trampa común:** Llamar a `afterNextRender(...)` dentro de `ngOnInit` o en un método asíncrono sin pasar un `Injector`: esta función requiere ejecutarse dentro de un contexto de inyección activo (normalmente el `constructor` del componente) salvo que inyectes `Injector` explícitamente.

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

> **Problema real:** Un equipo repite la misma conversión `metros >= 1000 ? ...` y manipulación manual de estilos de alerta en diez componentes distintos, duplicando lógica visual y provocando inconsistencias cuando cambia el umbral o el color corporativo.

> **Modelo mental:** Un pipe es un filtro puro de presentación para transformar datos dentro de `{{ ... }}`, mientras una directiva de atributo es un accesorio reutilizable que se engancha a cualquier etiqueta HTML existente (`<div [appResaltar]="true">`) para dotarla de comportamiento o estilos reactivos sin crear otro componente.

#### Glosario del tema

**`PipeTransform`**
- **Definición técnica:** Interfaz de `@angular/core` que obliga a implementar el método `transform(value, ...args)` en clases decoradas con `@Pipe`.
- **En palabras sencillas:** El contrato que convierte un dato de entrada en el texto o valor formateado que verá el usuario en la plantilla.
- **Ejemplo:** `transform(metros: number): string { return metros >= 1000 ? ... : ...; }`.
- **Error típico:** Hacer peticiones HTTP o mutar el estado del componente dentro de `transform()`, rompiendo la predictibilidad y el rendimiento de la plantilla.

**Directiva de atributo (`@Directive`)**
- **Definición técnica:** Clase sin plantilla propia que se aplica mediante un selector de atributo CSS sobre elementos anfitriones para modificar su DOM, estilos o escucha de eventos.
- **En palabras sencillas:** Un comportamiento reutilizable que pegas como atributo en etiquetas HTML normales o en otros componentes.
- **Ejemplo:** `@Directive({ selector: '[appResaltar]', standalone: true })` aplicada como `<li [appResaltar]="esUrgente">`.
- **Error típico:** Olvidar añadir la directiva o el pipe en el arreglo `imports` del componente standalone que los usa en su plantilla, haciendo que el compilador ignore el atributo o falle al resolver el pipe.

**`input(defaultValue, { alias })`**
- **Definición técnica:** Opción de configuración de `input()` que expone hacia la plantilla un nombre de propiedad distinto al nombre de la propiedad TypeScript interna de la directiva o componente.
- **En palabras sencillas:** Permite que la directiva se llame `urgente` por dentro en TypeScript pero reciba el valor usando el propio selector `[appResaltar]` desde fuera.
- **Ejemplo:** `urgente = input(false, { alias: 'appResaltar' });`.
- **Error típico:** Poner un atributo sin corchetes `<div appResaltar="true">` esperando pasar un booleano: sin corchetes, Angular pasa la cadena literal `"true"` en vez de `boolean`.

#### CÓMO FUNCIONA
El pipe `DistanciaPipe` toma un número de metros y lo formatea en cada cambio de entrada, mientras `ResaltarDirective` recibe el booleano mediante `[appResaltar]` y usa `effect()` para sincronizar el estilo `background` del `ElementRef` anfitrión cada vez que cambia la señal `urgente()`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Centro de control logístico Tienda Aurora (aurora-angular)** · Carpeta viva `~/labs/angular/aurora-angular` · Estado previo: continúas sobre tu carpeta viva `~/labs/angular/aurora-angular` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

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

> **Trampa común:** Usar `<div appResaltar="false">` (sin corchetes): como `"false"` es un string no vacío, en JavaScript resulta truthy si no hay transform booleano, y además rompe el tipado si `urgente` espera un `boolean`; enlaza expresiones tipadas siempre con `[appResaltar]="false"` o usa `transform: booleanAttribute`.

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

> **Problema real:** Un desarrollador añade un elemento a un array con `this.paquetes.push(nuevo)` y ve con sorpresa que el pipe `totalKilos` sigue mostrando el total anterior. Para "arreglarlo" cambia el pipe a `pure: false`, disparando el recálculo completo en cada movimiento del ratón o clic en toda la página.

> **Modelo mental:** Un pipe puro confía en la igualdad por referencia (`Object.is`): si le pasas el mismo objeto o array mutado por dentro, asume que nada cambió y devuelve el resultado en caché; un pipe impuro desactiva esa caché y se recalcula en cada ciclo de detección de cambios, mientras `signal` + actualización inmutable conserva la velocidad del pipe puro entregando una referencia nueva en cada cambio real.

#### Glosario del tema

**Pipe puro (`pure: true`)**
- **Definición técnica:** Pipe por defecto en Angular cuyo método `transform()` solo vuelve a ejecutarse cuando cambia un valor primitivo o la referencia en memoria de un objeto/array de entrada.
- **En palabras sencillas:** Un transformador inteligente con caché que no pierde tiempo recalculando si recibe exactamente el mismo dato.
- **Ejemplo:** `@Pipe({ name: 'totalKilos' })` recalcula cuando cambia la referencia de `paquetes`.
- **Error típico:** Mutar arrays u objetos in-place (`push`, `splice`, asignación directa de propiedades) esperando que el pipe puro detecte el cambio interno.

**Pipe impuro (`pure: false`)**
- **Definición técnica:** Pipe que omite la verificación de igualdad por referencia y ejecuta `transform()` en absolutamente cada ciclo de detección de cambios que afecte a su plantilla.
- **En palabras sencillas:** Un pipe sin caché que recalcula todo en cada evento o tick de Angular, por pequeño que sea.
- **Ejemplo:** `@Pipe({ name: 'totalKilosImpuro', pure: false })`.
- **Error típico:** Usar `pure: false` como parche rápido para arreglar mutaciones en listas grandes, degradando severamente el rendimiento de la interfaz.

**`AsyncPipe`**
- **Definición técnica:** Pipe integrado de `@angular/common` (`impuro` internamente para emitir notificaciones al recibir eventos) que se suscribe a un `Observable` o `Promise`, marca la vista para revisión con cada emisión y cancela la suscripción automáticamente en `ngOnDestroy`.
- **En palabras sencillas:** El enchufe directo entre un flujo asíncrono (`Observable$`) y tu HTML que se conecta y desconecta solo.
- **Ejemplo:** `<p>Camiones en ruta: {{ camiones$ | async }}</p>`.
- **Error típico:** Olvidar que cada aparición de `camiones$ | async` en la plantilla crea una suscripción independiente (salvo que se comparta con `@if (camiones$ | async; as total)` o `toSignal()`), duplicando peticiones HTTP frías.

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

> **Origen del ejemplo:** Proyecto **Centro de control logístico Tienda Aurora (aurora-angular)** · Carpeta viva `~/labs/angular/aurora-angular` · Estado previo: continúas sobre tu carpeta viva `~/labs/angular/aurora-angular` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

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

> **Trampa común:** Escribir `{{ stream$ | async }}` tres veces en la misma plantilla cuando `stream$` es un Observable HTTP frío: `AsyncPipe` se suscribirá tres veces y lanzará tres peticiones de red; guárdalo en un alias con `@if (stream$ | async; as dato)` o conviértelo una sola vez con `toSignal()`.

#### Ejercicio verificable 7
Básico. En el componente `Carga`, tras llamar a `agregarMutando(...)` (que hace `this.paquetes.push(...)`), ¿por qué `#puro` sigue mostrando `7 kg` mientras `#impuro` y `#senal` muestran `17 kg`?

<details>
<summary>Ver solución comentada</summary>

`this.paquetes.push(...)` modifica el array en el mismo espacio de memoria sin cambiar su referencia, por lo que `TotalKilosPipe` (puro por defecto) detecta la misma referencia y devuelve el resultado cacheado (`7 kg`). En cambio, `TotalKilosImpuroPipe` (`pure: false`) se reejecuta en cada detección de cambios, y `paquetesSignal.update(lista => [...lista, p])` crea una nueva referencia que sí invalida la caché del pipe puro.

</details>

**Respuesta esperada:** Porque .push() muta el array sin cambiar su referencia y el pipe puro solo reejecuta cuando cambia la referencia de entrada

</details>

> **Hacia dónde vamos:** En el [Módulo 2: Signals](/curso/angular/2) continuarás dentro de tu misma carpeta viva `~/labs/angular/aurora-angular` (sin empezar en carpetas desconectadas) para avanzar hacia **Signals — el nuevo modelo de reactividad**.
