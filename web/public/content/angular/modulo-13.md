# Módulo 13: Angular en producción — accesibilidad, seguridad e internacionalización

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Angular en producción — accesibilidad, seguridad e internacionalización**, comprobando su comportamiento con pruebas reproducibles.

El proyecto anterior demuestra integración técnica, pero una aplicación productiva debe funcionar para personas que navegan con teclado o lector, resistir datos hostiles, expresar correctamente idioma y tiempo y actualizarse sin degradar la experiencia. Este módulo convierte esas cualidades en pruebas y presupuestos automatizados.

Cada tema verifica su garantía con herramientas reales del ecosistema: `vitest-axe` para accesibilidad automatizada, `DomSanitizer` real de Angular para sanitización, `Intl.PluralRules` real para pluralización correcta, y la API oficial de test de bloques `@defer` para rendimiento diferido.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Accesibilidad es comportamiento, no una puntuación**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Angular en producción — accesibilidad, seguridad e internacionalización**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Angular organiza la aplicación mediante un árbol de componentes *standalone*, **inyección de dependencias jerárquica** y reactividad explícita basada en **Signals** y RxJS. La detección de cambios actualiza el DOM de forma granular cuando cambian las señales leídas en la plantilla, evitando ciclos innecesarios si mantienes el estado predecible e inmutable. En este módulo aplicas exactamente ese principio al trabajar con **Angular en producción — accesibilidad, seguridad e internacionalización**.

**Ficha conceptual (las 5 preguntas clave para Angular en producción — accesibilidad, seguridad e internacionalización):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Angular en producción — accesibilidad, seguridad e internacionalización** dentro de `angular`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Angular en producción — accesibilidad, seguridad e internacionalización** en proyectos de angular. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `angular`. |
| **Por qué se aplica aquí** | Porque dominar **Angular en producción — accesibilidad, seguridad e internacionalización** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Angular en producción — accesibilidad, seguridad e internacionalización**. |


### Tema 1: Accesibilidad es comportamiento, no una puntuación · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Asociar mensajes de error de formulario al `<input>` correspondiente usando `[attr.aria-describedby]` condicional y `role="alert"`.
- Ejecutar auditorías reales de accesibilidad en tests unitarios con `vitest-axe` verificando `resultados.violations` vacío.
- Tratar la accesibilidad como comportamiento automatizable en CI y no como una revisión visual puntual.

**Problema real:** Un formulario marca en rojo un campo obligatorio sin vincular el `<p>` del error con `aria-describedby` ni usar un `<label for="...">`; visualmente parece claro, pero un lector de pantalla solo anuncia «cuadro de texto» sin informar qué campo es ni por qué falló el envío.

**Modelo mental:** La accesibilidad vive en el árbol de accesibilidad (*AOM*) que el navegador deriva del DOM semántico y los atributos ARIA. Usar `[attr.aria-describedby]="mostrarError() ? 'destino-error' : null"` garantiza que el atributo solo exista cuando el nodo `#destino-error` realmente está en el DOM, evitando referencias rotas que `axe-core` marca como violaciones.

#### Conceptos clave
- **`aria-describedby`:** Atributo ARIA que vincula un control interactivo con el `id` del texto descriptivo o mensaje de error que el lector de pantalla debe anunciar.
- **`vitest-axe` / `axe-core`:** Motor automatizado de reglas WCAG que inspecciona el DOM renderizado en un test y reporta violaciones concretas de accesibilidad.
- **Atributo condicional (`[attr.x]="cond ? val : null"`):** Sintaxis de Angular que elimina completamente el atributo HTML cuando la expresión evalúa a `null`.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
  A["input sin aria-describedby"] --> X[axe: violación real]
  B["input con aria-describedby='error-id'"] --> Y[axe: sin violaciones]
```

1. **Campo desconectado del mensaje de error:** Cuando un `<input>` inválido carece de `aria-describedby`, el árbol de accesibilidad (*AOM*) no vincula el mensaje visual con el control, por lo que los lectores de pantalla omiten la causa del error y `axe-core` reporta una violación real.
2. **Enlace semántico condicional en Angular:** Al vincular `[attr.aria-describedby]="mostrarError() ? 'error-id' : null"` apuntando al `id` del mensaje de error, Angular solo inserta el atributo cuando el error está realmente en el DOM.
3. **Verificación automatizada:** Con la relación semántica presente, el lector anuncia el error al enfocar el campo y la auditoría con `vitest-axe` / `axe-core` pasa sin violaciones.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir demo-a11y
cd demo-a11y
npx -y @angular/cli@22 new . --standalone --style=css --routing=false --skip-git --defaults
npm install -D vitest-axe axe-core
mkdir -p src/app
```

```ts
// src/app/campo-con-error.component.ts
import { Component, input } from '@angular/core';

@Component({
  selector: 'app-campo-con-error',
  standalone: true,
  template: `
    <label for="destino">Dirección de destino</label>
    <input id="destino" type="text" [attr.aria-describedby]="mostrarError() ? 'destino-error' : null" />
    @if (mostrarError()) {
      <p id="destino-error" role="alert">La dirección es obligatoria</p>
    }
  `,
})
export class CampoConErrorComponent {
  mostrarError = input(false);
}
```

```ts
// src/app/campo-con-error.component.spec.ts
import { TestBed } from '@angular/core/testing';
import { axe } from 'vitest-axe';
import { CampoConErrorComponent } from './campo-con-error.component';

describe('CampoConErrorComponent', () => {
  it('sin errores axe no reporta ninguna violacion de accesibilidad', async () => {
    await TestBed.configureTestingModule({ imports: [CampoConErrorComponent] }).compileComponents();
    const fixture = TestBed.createComponent(CampoConErrorComponent);
    fixture.detectChanges();

    const resultados = await axe(fixture.nativeElement);
    expect(resultados.violations).toEqual([]); // auditoria REAL de axe-core: la lista de violaciones debe quedar vacia
  });

  it('con error visible el mensaje esta asociado correctamente al input', async () => {
    await TestBed.configureTestingModule({ imports: [CampoConErrorComponent] }).compileComponents();
    const fixture = TestBed.createComponent(CampoConErrorComponent);
    fixture.componentRef.setInput('mostrarError', true);
    fixture.detectChanges();

    const input = fixture.nativeElement.querySelector('input');
    const describedBy = input.getAttribute('aria-describedby');
    const mensaje = fixture.nativeElement.querySelector(`#${describedBy}`);

    expect(mensaje.textContent).toContain('La dirección es obligatoria');

    const resultados = await axe(fixture.nativeElement);
    expect(resultados.violations).toEqual([]);
  });
});
```

```bash
npx ng test --watch=false
```

```ts
const resultados = await ____(fixture.nativeElement);
expect(resultados.violations).toEqual([]);
```

> **Trampa común:** Dejar `aria-describedby="destino-error"` fijo en el `<input>` incluso cuando `@if (mostrarError())` oculta el `<p id="destino-error">`: el atributo apunta a un `id` inexistente en el DOM y rompe la semántica de accesibilidad. En Angular, enlaza `[attr.aria-describedby]` a `null` cuando el error no está visible.

#### Ejercicio verificable 1

En `campo-con-error.component.ts`, ¿qué ocurre en el DOM y en el test de `vitest-axe` si reemplazas `[attr.aria-describedby]="mostrarError() ? 'destino-error' : null"` por `aria-describedby=""` y eliminas el `<label for="destino">`?

**Respuesta esperada:** Sin `<label for="destino">` el `<input>` queda sin nombre accesible y `await axe(fixture.nativeElement)` devuelve una violación real (`label`), haciendo fallar `expect(resultados.violations).toEqual([])`; además, en el bloque de rellenar el hueco, la función que ejecuta la auditoría es `axe`.

</details>

### Tema 2: La seguridad automática tiene fronteras explícitas · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Explicar cómo `DomSanitizer` y `SecurityContext` limpian automáticamente etiquetas peligrosas (`<script>`, `onerror`) en bindings como `[innerHTML]`.
- Distinguir cuándo es legítimo usar `bypassSecurityTrustHtml` frente al riesgo de XSS al aplicarlo sobre datos provenientes de usuarios o APIs externas.
- Verificar el contraste entre un binding sanitizado automáticamente y un valor marcado explícitamente como `SafeHtml`.

**Problema real:** Un desarrollador que renderiza notas de entrega en HTML ve que Angular elimina un estilo o atributo y decide envolver el campo del usuario en `sanitizer.bypassSecurityTrustHtml(nota)`; al día siguiente, un comentario con `<img src=x onerror=alert(1)>` ejecuta JavaScript arbitrario en las sesiones de todos los operadores.

**Modelo mental:** El compilador de plantillas de Angular clasifica cada binding según su `SecurityContext` (`HTML`, `STYLE`, `URL`, `RESOURCE_URL`) y pasa cualquier valor no confiable por `DomSanitizer` antes de tocar el DOM. `bypassSecurityTrust*` no limpia el texto: simplemente lo envuelve en una marca interna que le dice a Angular «confía ciegamente en esta cadena y omite la sanitización».

#### Conceptos clave
- **`DomSanitizer`:** Servicio interno de Angular que neutraliza contenido potencialmente peligroso antes de insertarlo en el DOM según su contexto de seguridad.
- **`SecurityContext`:** Enumeración (`HTML`, `STYLE`, `URL`, `RESOURCE_URL`, `SCRIPT`) que determina qué reglas de sanitización aplica Angular a cada binding.
- **`bypassSecurityTrustHtml`:** Método de escape que envuelve una cadena como `SafeHtml` para saltarse la sanitización automática; solo es seguro con HTML estático o previamente sanitizado en servidor/librería confiable.

#### LA ANALOGÍA
**Conceptos clave:** `SecurityContext`, sanitización automática, `bypassSecurityTrustHtml`.

Angular trata los valores enlazados como no confiables y sanitiza según el contexto (HTML, URL, etc.); `[innerHTML]` sanitiza automáticamente contenido peligroso como `<script>`. `bypassSecurityTrustHtml(...)` NO "sanitiza mejor": desactiva la protección por completo, afirmando que el valor ya fue revisado — debe usarse únicamente cerca de una fuente controlada, nunca sobre contenido de usuario sin revisión real.

**Analogía:** Angular ofrece un cinturón de seguridad automático; `bypassSecurityTrust...` es desabrocharlo deliberadamente. Puede existir una situación controlada para hacerlo, pero eso no vuelve el choque seguro.

**Diagrama:**

```
┌── [innerHTML] normal ─────────────┐  <script> ELIMINADO automáticamente
└──────────────────────────┘
┌── bypassSecurityTrustHtml ────────┐  <script> PASA sin ninguna protección
└──────────────────────────┘
```

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Objetivo observable
Al finalizar podrás confirmar, con el `DomSanitizer` real de Angular, que un binding `[innerHTML]` normal elimina contenido peligroso (como una etiqueta `<script>`), y contrastarlo con `bypassSecurityTrustHtml`, que deliberadamente desactiva esa protección.

**Conocimiento previo:** Módulo 7 de este track (HttpClient, datos externos).

> **Trampa común:** Creer que `bypassSecurityTrustHtml(html)` «sanitiza de forma segura» una cadena para poder usarla en `[innerHTML]`: hace exactamente lo contrario, desactiva la sanitización de Angular y expone la app a XSS si `html` contiene entrada de usuario no depurada.

#### Ejercicio verificable 2

Si enlazas `<div [innerHTML]="contenido"></div>` con `contenido = '<p>Hola</p><script>window.hacked = true</script>'` sin llamar a `bypassSecurityTrustHtml`, ¿qué conserva Angular en el DOM y qué elimina?

**Respuesta esperada:** Angular conserva `<p>Hola</p>` y elimina automáticamente la etiqueta `<script>...</script>` (emitiendo una advertencia de sanitización en desarrollo), impidiendo que el script malicioso se inserte o ejecute.

</details>

### Tema 3: Internacionalizar implica significado, no reemplazo de texto · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Utilizar `Intl.PluralRules('es')` para seleccionar categorías gramaticales (`'one'`, `'other'`) según reglas CLDR reales del idioma.
- Escribir pruebas unitarias que validen el caso borde del `0` en español (`'0 tareas pendientes'`, categoría `'other'`) frente a `1` (`'1 tarea pendiente'`).
- Evitar concatenaciones frágiles de cadenas (`cantidad === 1 ? ...`) que se rompen al añadir idiomas con múltiples formas plurales.

**Problema real:** Una interfaz traduce literales concatenando `cantidad + (cantidad === 1 ? ' tarea' : ' tareas')`; al internacionalizar la app a polaco o árabe (que tienen categorías `few`, `many`, `zero` y `two`), las traducciones se vuelven gramaticalmente incorrectas porque el código asumió que todos los idiomas solo tienen dos formas.

**Modelo mental:** La pluralización es una función del *locale* y no una simple comparación `n === 1`. `Intl.PluralRules(locale).select(n)` delega al estándar Unicode CLDR del navegador la clasificación de cualquier número en su categoría plural exacta (`zero`, `one`, `two`, `few`, `many`, `other`), desacoplando la lógica numérica de las cadenas traducidas.

#### Conceptos clave
- **`Intl.PluralRules`:** API estándar de internacionalización de JavaScript que determina la categoría plural correspondiente a un número para un *locale* dado.
- **Categorías CLDR:** Conjunto estándar de reglas lingüísticas (`zero`, `one`, `two`, `few`, `many`, `other`) mantenidas por Unicode para pluralizar correctamente todos los idiomas.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
  N[cantidad = 0] --> R["Intl.PluralRules('es').select(0)"]
  R --> C["'other' -> '0 tareas'"]
  N2[cantidad = 1] --> R2["Intl.PluralRules('es').select(1)"]
  R2 --> C2["'one' -> '1 tarea'"]
```

1. **Clasificación delegada a `Intl.PluralRules`:** En lugar de escribir `cantidad === 1 ? 'tarea' : 'tareas'`, llamas a `new Intl.PluralRules('es').select(cantidad)` para que el motor ICU/CLDR del navegador determine la categoría gramatical del número.
2. **Mapeo por categoría plural del *locale*:** Para `0`, el español devuelve `'other'` (produciendo `'0 tareas'`); para `1`, devuelve `'one'` (produciendo `'1 tarea'`).
3. **Escalabilidad real a otros idiomas:** Al basar la lógica en categorías CLDR (`zero`, `one`, `two`, `few`, `many`, `other`) y no en condicionales rígidos, la misma función se adapta a idiomas con múltiples formas plurales simplemente cambiando el *locale* y su mapa de plantillas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir -p src/app
```

```ts
// src/app/pluralizar-tareas.ts
const reglasEspanol = new Intl.PluralRules('es');

export function pluralizarTareas(cantidad: number): string {
  const categoria = reglasEspanol.select(cantidad); // 'one' | 'other' en español

  switch (categoria) {
    case 'one':
      return `${cantidad} tarea pendiente`;
    case 'other':
      return `${cantidad} tareas pendientes`;
    default:
      return `${cantidad} tareas pendientes`;
  }
}
```

```ts
// src/app/pluralizar-tareas.spec.ts
import { pluralizarTareas } from './pluralizar-tareas';

describe('pluralizarTareas', () => {
  it('usa la forma singular real para exactamente 1', () => {
    expect(pluralizarTareas(1)).toBe('1 tarea pendiente');
  });

  it('usa la forma plural real para 0', () => {
    expect(pluralizarTareas(0)).toBe('0 tareas pendientes'); // en español, 0 usa la forma plural, NO singular
  });

  it('usa la forma plural real para cantidades mayores a 1', () => {
    expect(pluralizarTareas(5)).toBe('5 tareas pendientes');
  });
});
```

```bash
npx ng test --watch=false
```

```ts
const categoria = reglasEspanol.____(cantidad);
```

**Trampa común:** Instanciar `new Intl.PluralRules('es')` dentro de un pipe impuro o de un método llamado en cada ciclo de detección de cambios para cientos de filas: crear formateadores `Intl` repetidamente es costoso; instáncialos una vez por *locale* (a nivel de módulo o servicio) y reutilízalos.

#### Ejercicio verificable 3

En `pluralizar-tareas.ts`, ¿qué método completa el hueco `reglasEspanol.____(cantidad)` y qué categoría devuelve para `cantidad = 0` en el locale `'es'`?

**Respuesta esperada:** El método es `select` (`reglasEspanol.select(cantidad)`), y para `0` en español devuelve `'other'`, lo que produce `'0 tareas pendientes'`.

</details>

### Tema 4: Rendimiento y actualización son contratos de experiencia · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Diferir la carga y renderización de secciones pesadas con `@defer (on interaction)` y `@placeholder` para reducir el bundle inicial.
- Inspeccionar y controlar bloques diferidos en tests unitarios con `fixture.getDeferBlocks()` y `DeferBlockState.Complete`.
- Verificar que el contenido diferido no existe en el DOM inicial y solo aparece cuando se cumple su disparador.

**Problema real:** Un dashboard de entregas carga al inicio un panel de métricas con librerías de gráficos que el 80 % de los usuarios nunca abre, disparando el *Total Blocking Time* y degradando el *Interaction to Next Paint* (INP) incluso antes de interactuar con la página.

**Modelo mental:** `@defer` instruye al compilador de Angular a dividir en un chunk separado los componentes standalone usados exclusivamente dentro del bloque y a retrasar tanto su descarga como su instanciación hasta que el disparador (`on interaction`, `on viewport`, `on idle`) se cumpla, mostrando mientras tanto el `@placeholder` liviano.

#### Conceptos clave
- **`@defer`:** Bloque de control de plantillas de Angular que habilita *lazy loading* declarativo a nivel de subárbol de plantilla.
- **`@placeholder`:** Contenido ligero que se renderiza inicialmente en lugar del bloque diferido hasta que el disparador se activa.
- **`fixture.getDeferBlocks()`:** API de testing de Angular que devuelve manejadores (`DeferBlockFixture`) para transicionar bloques `@defer` a estados como `Placeholder`, `Loading`, `Complete` o `Error`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```
┌── Carga inicial ──────────────────┐  contenido crítico + placeholder del @defer
└──────────────────────────┘
┌── Disparador cumplido ────────────┐  Angular carga y renderiza el bloque diferido
└──────────────────────────┘
```

```bash
mkdir -p src/app
```

```ts
// src/app/panel-metricas.component.ts
import { Component } from '@angular/core';

@Component({
  selector: 'app-panel-metricas',
  standalone: true,
  template: `
    <h2>Panel de entregas</h2>
    @defer (on interaction) {
      <section data-testid="metricas-pesadas">Métricas detalladas cargadas</section>
    } @placeholder {
      <button type="button">Ver métricas detalladas</button>
    }
  `,
})
export class PanelMetricasComponent {}
```

```ts
// src/app/panel-metricas.component.spec.ts
import { DeferBlockState, TestBed } from '@angular/core/testing';
import { PanelMetricasComponent } from './panel-metricas.component';

describe('PanelMetricasComponent', () => {
  it('el contenido diferido NO se renderiza en la carga inicial', async () => {
    await TestBed.configureTestingModule({ imports: [PanelMetricasComponent] }).compileComponents();
    const fixture = TestBed.createComponent(PanelMetricasComponent);
    fixture.detectChanges();

    const metricas = fixture.nativeElement.querySelector('[data-testid="metricas-pesadas"]');
    expect(metricas).toBeNull(); // el bloque @defer aun no se disparo: NO esta en el DOM

    const placeholder = fixture.nativeElement.querySelector('button');
    expect(placeholder.textContent).toContain('Ver métricas detalladas');
  });

  it('tras disparar la interaccion, el bloque diferido SI se renderiza', async () => {
    await TestBed.configureTestingModule({ imports: [PanelMetricasComponent] }).compileComponents();
    const fixture = TestBed.createComponent(PanelMetricasComponent);
    fixture.detectChanges();

    // API oficial para inspeccionar y controlar bloques @defer en tests
    const [bloqueDeferido] = await fixture.getDeferBlocks();

    await bloqueDeferido.render(DeferBlockState.Complete); // fuerza el estado "completo" sin esperar el disparador real
    fixture.detectChanges();

    const metricas = fixture.nativeElement.querySelector('[data-testid="metricas-pesadas"]');
    expect(metricas.textContent).toContain('Métricas detalladas cargadas');
  });
});
```

```bash
npx ng test --watch=false
```

```ts
const [bloqueDeferido] = await fixture.getDeferBlocks();
await bloqueDeferido.____();
```

**Trampa común:** Referenciar el mismo componente pesado tanto dentro de `@defer` como fuera de él (o en un `@ViewChild` estático del mismo componente): al existir una referencia ansiosa fuera del `@defer`, el bundler no puede extraerlo a un chunk diferido y se descarga igual en la carga inicial.

#### Ejercicio verificable 4

En `panel-metricas.component.spec.ts`, ¿qué llamada completa el bloque `await bloqueDeferido.____()` para renderizar el contenido diferido en el test y qué contiene el DOM antes de ejecutarla?

**Respuesta esperada:** Se completa con `render(DeferBlockState.Complete)`. Antes de esa llamada, `[data-testid="metricas-pesadas"]` es `null` y solo está renderizado el `<button>` del `@placeholder` con el texto `'Ver métricas detalladas'`.

</details>

### Tema 5: Perfilar con Angular DevTools y el panel Performance de Chrome · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Grabar ciclos de detección de cambios con Angular DevTools Profiler y localizar el componente más ancho en el *flame graph*.
- Reemplazar cálculos costosos invocados desde la plantilla por un `computed()` memoizado que solo se recalcula cuando cambia `filtro()`.
- Habilitar `enableProfiling()` en el arranque de Angular 20+ para correlacionar eventos del framework directamente en el panel Performance de Chrome.

**Problema real:** Al escribir una letra en el buscador de `ListaEnvios`, la interfaz se congela cientos de milisegundos porque la plantilla llama a un método `puntaje(envio)` que recorre 500 envíos × 200 paradas con `Math.sqrt` en cada ciclo de detección de cambios, incluso cuando los datos no cambiaron.

**Modelo mental:** Cualquier método llamado en una expresión de plantilla se vuelve a ejecutar en cada ciclo de verificación del componente. Al mover el filtrado y el `reduce` a un `computed()`, Angular cachea el array resultante y solo lo recalcula cuando `envios()` o `filtro()` emiten un cambio real, reduciendo drásticamente el ancho de la barra de `ListaEnvios` en el *flame graph*.

#### Conceptos clave
- **`enableProfiling()`:** Función de `@angular/core` (Angular 20+) que emite marcas de rendimiento de Angular visibles en la línea de tiempo del panel Performance de Chrome DevTools.
- **Memoización con `computed()`:** Almacenamiento automático del resultado derivado de una o más señales hasta que alguna dependencia cambia.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    G["Grabar en Profiler"] --> C["Elegir el ciclo más alto"]
    C --> F["Flame graph: componente más ancho"]
    F --> H["Hipótesis: método en plantilla"]
    H --> X["Cambiar a computed"]
    X --> G2["Grabar otra vez y comparar"]
```

1. **Medición antes de tocar código:** Graba la interacción lenta en el Profiler de Angular DevTools y selecciona la barra de ciclo de detección de cambios más alta.
2. **Identificación del cuello de botella en el *flame graph*:** El bloque más ancho señala el componente responsable y revela la hipótesis concreta: un método llamado directamente desde la plantilla (como `puntaje(envio)`) se recalcula para todas las filas en cada ciclo.
3. **Refactorización a `computed()` y verificación:** Reemplazar el método en plantilla por un `computed()` memoriza el resultado mientras los signals de entrada no cambien; volver a grabar en el Profiler te confirma con cifras reales cuánto cayó el tiempo de ejecución.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```ts
import { Component, computed, signal } from '@angular/core';

interface Envio { codigo: string; paradas: number[]; }

@Component({
  selector: 'app-lista-envios',
  template: `
    <input (input)="filtro.set($any($event.target).value)" placeholder="Buscar" />
    <!-- ANTES: puntaje(envio) corría en cada ciclo, para cada fila -->
    @for (fila of filas(); track fila.codigo) {
      <p>{{ fila.codigo }} · puntaje {{ fila.puntaje }}</p>
    }
  `,
})
export class ListaEnvios {
  readonly filtro = signal('');
  private readonly envios = signal<Envio[]>(
    Array.from({ length: 500 }, (_, i) => ({ codigo: `ENV-${i}`, paradas: Array.from({ length: 200 }, (_, j) => j * i) })),
  );
  // DESPUÉS: el cálculo se hace una vez por cambio de filtro, no en cada ciclo.
  readonly filas = computed(() =>
    this.envios()
      .filter((e) => e.codigo.includes(this.filtro().toUpperCase()))
      .map((e) => ({ codigo: e.codigo, puntaje: e.paradas.reduce((a, b) => a + Math.sqrt(b), 0).toFixed(0) })),
  );
}
```

```ts
import { enableProfiling } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

enableProfiling(); // Angular 20+: eventos de Angular en el panel Performance de Chrome
bootstrapApplication(App, appConfig);
```

```bash
ng serve
# 1) abre Angular DevTools > Profiler > Start recording
# 2) escribe "ENV-1" en el buscador y detén la grabación
# 3) elige el ciclo más alto y busca ListaEnvios en el flame graph
```

```text
Antes: el flame graph muestra ListaEnvios como el bloque más ancho de cada ciclo al escribir.
Después: el ciclo al escribir baja de forma visible y ListaEnvios deja de ser el bloque dominante.
```

**Trampa común:** Optimizar a ciegas basándose en intuiciones o dejar `enableProfiling()` activado sin evaluar su sobrecarga, o intentar abrir el Profiler de Angular DevTools sobre un build de producción (`ng build`), donde las utilidades de depuración están desactivadas. Mide primero en desarrollo, aplica un cambio a la vez y vuelve a grabar para confirmar la mejora.

#### Ejercicio verificable 5

En `ListaEnvios`, si en lugar de `readonly filas = computed(...)` vuelves a llamar a un método `calcularFilas()` directamente en `@for (fila of calcularFilas(); track fila.codigo)`, ¿qué efecto observable verás en Angular DevTools Profiler al dispararse cualquier otro evento del componente?

**Respuesta esperada:** El *flame graph* volverá a mostrar `ListaEnvios` como un bloque ancho en cada ciclo de detección de cambios aunque `filtro()` no haya cambiado, porque `calcularFilas()` recalcula las 500 × 200 iteraciones de `Math.sqrt` en cada chequeo en lugar de devolver el resultado memoizado por `computed()`.

</details>

### Tema 6: CSP con nonce y Trusted Types en Angular · Experto · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Generar un `nonce` criptográfico único por petición en SSR (`randomBytes(16).toString('base64')`) e inyectarlo tanto en la cabecera `Content-Security-Policy` como en `ngCspNonce`.
- Configurar `require-trusted-types-for 'script'` junto a las políticas `trusted-types angular angular#unsafe-bypass` para frenar XSS basado en DOM.
- Verificar en las DevTools (Network y Console) que los scripts legítimos con nonce corren sin errores mientras un `<script>` inyectado sin nonce es bloqueado.

**Problema real:** Un equipo activa una cabecera CSP genérica con `'unsafe-inline'` para evitar que fallen los estilos de Angular, dejando abierta la puerta a la ejecución de scripts inyectados; o bien reutiliza el mismo `nonce` fijo en todas las respuestas HTML, permitiendo que un atacante lo lea y lo copie en un ataque XSS.

**Modelo mental:** Una CSP estricta con `nonce` por respuesta funciona como un pase de un solo uso emitido por el servidor: el navegador solo ejecuta scripts y estilos etiquetados con ese valor aleatorio irrepetible. Al pasar el mismo valor mediante `ngCspNonce` en `<app-root>`, Angular lo propaga automáticamente a los estilos en línea que inyecta en tiempo de ejecución, mientras `Trusted Types` obliga a que cualquier escritura en sinks peligrosos del DOM (`innerHTML`) pase por las políticas aprobadas de Angular.

#### Conceptos clave
- **CSP (`Content-Security-Policy`):** Cabecera HTTP que restringe qué scripts, estilos y recursos puede ejecutar o cargar el navegador en el documento.
- **`nonce` criptográfico (`ngCspNonce`):** Valor aleatorio de un solo uso generado por petición en el servidor; `ngCspNonce` informa a Angular qué nonce aplicar a sus estilos dinámicos.
- **Trusted Types:** API de seguridad del navegador que bloquea la asignación de cadenas sin validar a sinks peligrosos del DOM (como `innerHTML`), exigiendo objetos creados por políticas declaradas (`angular`).

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    S["Servidor: genera nonce aleatorio"] -->|"cabecera CSP + index.html con nonce"| N["Navegador"]
    N --> A{"¿El script tiene el nonce?"}
    A -->|sí| OK["se ejecuta"]
    A -->|no| B["bloqueado y reportado"]
    N --> T{"¿innerHTML con TrustedHTML?"}
    T -->|no| B
```

1. **Emisión de un `nonce` único por respuesta:** El servidor genera bytes aleatorios (`randomBytes`) en cada solicitud HTTP, los incluye en la cabecera `Content-Security-Policy` y los inyecta en `index.html` y en `ngCspNonce` para Angular.
2. **Filtrado de scripts en el navegador:** Cuando el navegador encuentra un `<script>`, comprueba si porta exactamente el `nonce` de esa respuesta; cualquier script inyectado por XSS carece del token y queda bloqueado y reportado antes de ejecutarse.
3. **Defensa en DOM con Trusted Types:** Con `require-trusted-types-for 'script'`, cualquier escritura peligrosa en sumideros como `innerHTML` exige un objeto `TrustedHTML` producido por una política autorizada (como la de Angular), bloqueando cadenas crudas no sanitizadas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```text
Content-Security-Policy: script-src 'nonce-R4nd0m' 'strict-dynamic'; object-src 'none'; base-uri 'self';
  require-trusted-types-for 'script'; trusted-types angular angular#unsafe-bypass
```

```ts
import { AngularNodeAppEngine, createNodeRequestHandler, writeResponseToNodeResponse } from '@angular/ssr/node';
import express from 'express';
import { randomBytes } from 'node:crypto';

const app = express();
const angularApp = new AngularNodeAppEngine();

app.use(async (req, res, next) => {
  const nonce = randomBytes(16).toString('base64'); // uno distinto por respuesta
  res.setHeader('Content-Security-Policy', [
    `script-src 'nonce-${nonce}' 'strict-dynamic'`,
    "object-src 'none'",
    "base-uri 'self'",
    "require-trusted-types-for 'script'",
    'trusted-types angular angular#unsafe-bypass',
  ].join('; '));
  const respuesta = await angularApp.handle(req);
  if (!respuesta) return next();
  // Reemplaza el marcador del index.html por el nonce real.
  const html = (await respuesta.text()).replaceAll('RANDOM_NONCE', nonce);
  const cabeceras = new Headers(respuesta.headers);
  cabeceras.delete('content-length'); // el tamaño cambió al reemplazar el marcador
  await writeResponseToNodeResponse(new Response(html, { status: respuesta.status, headers: cabeceras }), res);
});

export const reqHandler = createNodeRequestHandler(app);
```

```html
<!doctype html>
<html lang="es">
  <body>
    <!-- Angular usa este nonce para sus estilos en línea. -->
    <app-root ngCspNonce="RANDOM_NONCE"></app-root>
  </body>
</html>
```

```bash
ng build
npm run serve:ssr:academia-ssr
# en DevTools > Network, revisa la cabecera Content-Security-Policy del documento
```

```text
La cabecera Content-Security-Policy del documento muestra un nonce distinto en cada recarga.
La aplicación funciona sin errores de CSP en la consola.
Un <script> inyectado sin nonce aparece en consola como «Refused to execute inline script because it violates the following Content Security Policy directive».
```

**Trampa común:** Reemplazar `RANDOM_NONCE` en el HTML del servidor SSR olvidando eliminar la cabecera `content-length` (`cabeceras.delete('content-length')`) o reutilizando el mismo `nonce` cacheado en una CDN: si `content-length` no coincide con el nuevo tamaño del cuerpo la respuesta se trunca, y si el `nonce` se cachea entre usuarios pierde toda su protección criptográfica.

#### Ejercicio verificable 6

En el middleware SSR de Express, ¿por qué se ejecuta `cabeceras.delete('content-length')` después de `replaceAll('RANDOM_NONCE', nonce)` y qué ocurriría en el navegador si el `nonce` de la cabecera `Content-Security-Policy` no coincidiera con el atributo `ngCspNonce` del `<app-root>`?

**Respuesta esperada:** `cabeceras.delete('content-length')` se ejecuta porque la longitud en bytes del `nonce` en Base64 difiere de la de `'RANDOM_NONCE'`, evitando respuestas truncadas; si el nonce de la cabecera no coincidiera con `ngCspNonce`, el navegador bloquearía los estilos en línea inyectados por Angular y reportaría violaciones de CSP en la consola.

</details>

#### Criterios de adopción en Angular 21+ / v22 y auditoría integral

1. **Adopción por estabilidad:** usa `standalone`, `@if`/`@for`, `input()`/`output()`, `computed()`, `@defer` y Zoneless donde ya son estables; mantén las APIs experimentales encapsuladas tras un adaptador para poder actualizarlas con `ng update` sin reescribir vistas.
2. **Auditoría de seguridad, accesibilidad y rendimiento:** ejecuta las pruebas de contraste, navegación por teclado y perfilado en producción antes de aprobar un release:

```bash
npx ng build --configuration production
npx ng test --watch=false
```

3. **Proyecto de ampliación:** añade CSP estricta con `nonce` por petición, cabecera `Trusted-Types: angular` y reporte Core Web Vitals (INP < 200 ms) sobre una ruta pesada cargada con `@defer (on viewport)`.

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Accesibilidad es comportamiento, no una puntuación**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Angular en producción — accesibilidad, seguridad e internacionalización** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un componente se suscribe manualmente a un `Observable` HTTP/intervalo sin `takeUntilDestroyed()` y al navegar fuera sigue ejecutándose en segundo plano. ¿Qué fuga produce y cómo la evitas?

#### Procedimiento recomendado antes de programar (Angular en producción — accesibilidad, seguridad e internacionalización)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Angular en producción — accesibilidad, seguridad e internacionalización** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Angular en producción — accesibilidad, seguridad e internacionalización** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En interfaces reactivas modernas, el flujo de datos unidireccional actualiza el DOM solo cuando cambia el estado (signals/hooks/observables), evitando mutaciones directas y fugas de memoria al cancelar suscripciones en el desmontaje.
- **Paso 1 · Desarrollo paso a paso:** 1. Verifica tu carpeta actual con `pwd` y confirma que estás dentro de tu carpeta viva del curso.
2. Ejecuta el ejemplo base sin errores y cambia un valor concreto (por ejemplo, un texto, número o estado inicial).
3. Vuelve a ejecutar y verifica que la salida o la vista previa refleja exactamente el cambio esperado.
- **Comprobación:** Comprueba en el navegador o test de componente que el estado inicial, las transiciones y la limpieza de efectos funcionen sin errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Angular en producción — accesibilidad, seguridad e internacionalización** para evitar fallos silenciosos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Angular en producción — accesibilidad, seguridad e internacionalización** para evitar fallos silenciosos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En Angular moderno, los componentes *standalone* usan Signals (`signal`, `computed`, `effect`) o RxJS con flujo unidireccional, inyección de dependencias mediante `inject()` y detección de cambios granular sin mutaciones ocultas.
- **Paso 1 · Desarrollo paso a paso:** 1. Identifica qué entrada puede romper el comportamiento normal (cadena vacía, `null`, `undefined` o número negativo).
2. Agrega una guarda explícita al inicio de la función o componente que devuelva un mensaje o estado seguro.
3. Prueba tanto el caso válido como el caso inválido y confirma que ninguno lanza una excepción sin controlar.
- **Comprobación:** Ejecuta `ng test` / prueba unitaria verificando que las señales actualicen la vista y no queden suscripciones abiertas.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Extiende la solución de **Angular en producción — accesibilidad, seguridad e internacionalización** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Extiende la solución de **Angular en producción — accesibilidad, seguridad e internacionalización** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Extrae la transformación de datos a una función pura sin dependencias del DOM.
2. Invoca esa función tanto desde la interfaz como desde un archivo de verificación rápida o prueba unitaria.
3. Confirma con entrada válida y entrada límite que el resultado coincide con lo esperado.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 12](/curso/angular/12) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 14](/curso/angular/14).
