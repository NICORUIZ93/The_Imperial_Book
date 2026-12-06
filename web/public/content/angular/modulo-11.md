# Módulo 11: Performance, SSR y zoneless

Cada tema verifica su garantía con la API real correspondiente: `renderApplication` de `@angular/platform-server` para SSR real, un contraste determinista/no-determinista para hidratación, la API oficial de bloques `@defer` (estado `Error`) y `provideZonelessChangeDetection()` real para el modo sin Zone.js.

> **De dónde venimos:** En el [Módulo 10: Testing](/curso/angular/10) cerraste *Práctica verificable de Testing*. Continúas trabajando dentro de tu misma carpeta viva `~/labs/angular/aurora-angular` (proyecto **Centro de control logístico Tienda Aurora (aurora-angular)**) para dar el siguiente paso lógico: **Performance, SSR y zoneless**. Si abres una nueva terminal, sitúate primero con `cd ~/labs/angular/aurora-angular`.

## Aprende construyendo

### Tema 1: Server-Side Rendering · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- renderizar un componente standalone a HTML completo en Node.js mediante `renderApplication` de `@angular/platform-server`;
- pasar el `BootstrapContext` recibido por `renderApplication` hacia `bootstrapApplication(...)` para evitar el error `NG0401`;
- comprobar que el servidor entrega contenido ya resuelto antes de ejecutar JavaScript en el navegador.

> **Problema real:** Una página pública de seguimiento de envíos solo usa renderizado en cliente (CSR). Cuando los buscadores o un teléfono con red lenta descargan la URL, reciben un `<app-root></app-root>` vacío y el usuario mira una pantalla en blanco hasta que descarga, parsea y ejecuta todo el bundle JavaScript.

> **Modelo mental:** Con Server-Side Rendering (SSR), el mismo código Angular corre primero en el servidor sobre un DOM virtualizado (`@angular/platform-server`): `renderApplication` recibe una función de arranque con su `BootstrapContext`, resuelve plantillas y datos iniciales y devuelve una cadena HTML completa lista para pintarse al instante en el navegador mientras se descarga el JS en segundo plano.

#### Glosario del tema

**renderApplication**
- **Definición técnica:** Función de `@angular/platform-server` que ejecuta el arranque de una aplicación Angular standalone en el servidor contra un documento HTML base y devuelve una `Promise<string>` con el HTML serializado.
- **En palabras sencillas:** El motor que convierte tus componentes Angular en HTML real desde Node.js sin necesidad de un navegador.
- **Ejemplo:** `const html = await renderApplication((context) => bootstrapApplication(ResumenEnvioComponent, { providers: [] }, context), { document: '<app-resumen-envio></app-resumen-envio>' });`.
- **Error típico:** Omitir el tercer parámetro `context` (`BootstrapContext`) dentro de `bootstrapApplication(...)` al renderizar en servidor, lo que lanza `NG0401`.

**BootstrapContext**
- **Definición técnica:** Contexto creado por la plataforma de servidor y pasado al callback de `renderApplication` para vincular la instancia de aplicación con la plataforma Node y la petición actual.
- **En palabras sencillas:** El pase de plataforma que le dice a `bootstrapApplication` en qué servidor y documento está arrancando.
- **Ejemplo:** `(context) => bootstrapApplication(ResumenEnvioComponent, { providers: [] }, context)`.
- **Error típico:** Reutilizar la función `bootstrapApplication(App, appConfig)` del navegador sin aceptar ni reenviar `context` en `main.server.ts`.

#### LA IDEA EN UNA FRASE
**Al finalizar podrás confirmar, con renderApplication real de @angular/platform-server (la misma API que usa el servidor de SSR de Angular internamente), que el HTML generado contiene el contenido de datos ya resuelto, sin depender de que ningún JavaScript se ejecute en el navegador.**

#### CÓMO FUNCIONA
```mermaid
flowchart LR
  A[renderApplication] --> B[Angular ejecuta en Node.js]
  B --> C[HTML completo CON datos ya resueltos]
  C --> D[navegador muestra de inmediato, sin esperar JS]
```

1. **Ejecución en Node.js con `renderApplication`:** En el servidor, `@angular/platform-server` arranca la app Angular con su `BootstrapContext` sobre un DOM virtualizado sin necesidad de un navegador real.
2. **Resolución previa de plantillas y datos:** Angular evalúa componentes, rutas y datos antes de responder, serializando el árbol resultante en un documento HTML completo.
3. **Pintura inmediata en el cliente:** El navegador recibe y dibuja el contenido ya resuelto desde el primer byte sin esperar a descargar ni ejecutar el bundle JavaScript, mejorando tanto el tiempo hasta el primer pintado como el SEO.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Centro de control logístico Tienda Aurora (aurora-angular)** · Carpeta viva `~/labs/angular/aurora-angular` · Estado previo: continúas sobre tu carpeta viva `~/labs/angular/aurora-angular` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```bash
mkdir demo-ssr
cd demo-ssr
npx -y @angular/cli@22 new . --standalone --style=css --routing=false --skip-git --defaults --ssr
mkdir -p src/app
```

```ts
// src/app/resumen-envio.component.ts
import { Component } from '@angular/core';

@Component({
  selector: 'app-resumen-envio',
  standalone: true,
  template: `<h1>Envío PED-001</h1><p>Estado: en tránsito</p>`,
})
export class ResumenEnvioComponent {}
```

```ts
// src/app/ssr-render.spec.ts
import { renderApplication } from '@angular/platform-server';
import { bootstrapApplication } from '@angular/platform-browser';
import { ResumenEnvioComponent } from './resumen-envio.component';

describe('SSR con renderApplication', () => {
  it('el HTML generado por el servidor ya contiene el contenido, sin ejecutar JS de cliente', async () => {
    const html = await renderApplication(
      // en Angular 22, en el servidor bootstrapApplication debe recibir el BootstrapContext (si no: NG0401)
      (context) => bootstrapApplication(ResumenEnvioComponent, { providers: [] }, context),
      { document: '<app-resumen-envio></app-resumen-envio>' }
    );

    expect(html).toContain('Envío PED-001');
    expect(html).toContain('en tránsito');
  });
});
```

```bash
npx ng test --watch=false
```

```ts
const html = await ____(
  (context) => bootstrapApplication(ResumenEnvioComponent, { providers: [] }, context),
  { document: '<app-resumen-envio></app-resumen-envio>' }
);
```

> **Trampa común:** Olvidar pasar el argumento `context` como tercer parámetro de `bootstrapApplication(Componente, config, context)` dentro de `renderApplication`: en el navegador es opcional, pero en SSR su ausencia dispara de inmediato el error `NG0401` (`Missing Platform`).

#### Ejercicio verificable 1
Básico. En el fragmento anterior (`const html = await ____(...)`), ¿qué función importada de `@angular/platform-server` ejecuta el renderizado en servidor para obtener la cadena HTML completa?

<details>
<summary>Ver solución comentada</summary>

`renderApplication` arranca la aplicación standalone con el `BootstrapContext` de servidor sobre la plantilla `document` y devuelve la promesa con el HTML completo ya renderizado.

</details>

**Respuesta esperada:** renderApplication

</details>

### Tema 2: Hidratación · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- activar la reutilización del DOM generado por el servidor mediante `provideClientHydration()` en `app.config.ts`;
- prevenir discrepancias de hidratación (*hydration mismatch*) y caídas en Node.js causadas por valores no deterministas o APIs exclusivas del navegador (`localStorage`, `window`);
- proteger accesos a APIs del navegador inyectando `PLATFORM_ID` y comprobando `isPlatformBrowser(this.platformId)`.

> **Problema real:** Un servicio lee el tema visual desde `localStorage.getItem('tema')` durante el render inicial. Al activar SSR, Node.js falla con `ReferenceError: localStorage is not defined` o, si se envuelve mal, el servidor renderiza `'claro'` mientras el cliente hidrata `'oscuro'`, provocando un parpadeo visual y error de discrepancia DOM en Angular.

> **Modelo mental:** La hidratación consiste en casar el HTML que llegó del servidor con los componentes vivos en el navegador sin destruir y reconstruir los nodos DOM existentes. Para que ese encaje funcione, el árbol que genera el servidor y el árbol inicial que espera el cliente deben ser deterministas e idénticos: cualquier acceso a almacenamiento del navegador o relojes/aleatorios debe diferirse o aislarse tras `isPlatformBrowser(this.platformId)` o ejecutarse tras la hidratación.

#### Glosario del tema

**provideClientHydration()**
- **Definición técnica:** Función de `@angular/platform-browser` registrada en `app.config.ts` que habilita la hidratación no destructiva del DOM entregado por SSR.
- **En palabras sencillas:** Le indica a Angular en el navegador que aproveche el HTML enviado por el servidor y solo le conecte los eventos y signals, en lugar de borrarlo y pintarlo de cero.
- **Ejemplo:** `providers: [provideRouter(routes), provideClientHydration()]`.
- **Error típico:** Activar SSR en el servidor (`provideServerRendering`) pero omitir `provideClientHydration()` en el cliente, causando un borrado y repintado completo de la pantalla al cargar JS.

**PLATFORM_ID e isPlatformBrowser**
- **Definición técnica:** Token de inyección de `@angular/core` junto con el guardián `isPlatformBrowser(platformId)` de `@angular/common` para discriminar si el código corre en navegador o en servidor.
- **En palabras sencillas:** Una comprobación segura para preguntar «¿estoy corriendo dentro de un navegador real?» antes de tocar `localStorage`, `window` o `document`.
- **Ejemplo:** `if (!isPlatformBrowser(this.platformId)) return 'claro';`.
- **Error típico:** Comprobar `typeof window !== 'undefined'` en tests bajo jsdom donde `window` y `localStorage` sí existen falsamente aunque `PLATFORM_ID` sea `'server'`.

#### CÓMO FUNCIONA

`PreferenciasService` inyecta `PLATFORM_ID`. Cuando `isPlatformBrowser(this.platformId)` devuelve `false` (servidor Node.js o test simulando `'server'`), retorna `'claro'` sin tocar `localStorage`. En el arranque completo de Angular 22, `app.config.server.ts` fusiona `appConfig` (que contiene `provideClientHydration()`) con `provideServerRendering(withRoutes(serverRoutes))` mediante `mergeApplicationConfig`.

#### LA IDEA EN UNA FRASE
**Al finalizar podrás demostrar, contrastando contenido determinista con no determinista, exactamente por qué el contenido no determinista (como Date.now() o Math.random() sin coordinación) produce una discrepancia entre lo que el servidor renderizó y lo que el cliente renderizaría al hidratarse.**

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Centro de control logístico Tienda Aurora (aurora-angular)** · Carpeta viva `~/labs/angular/aurora-angular` · Estado previo: continúas sobre tu carpeta viva `~/labs/angular/aurora-angular` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

**Contexto.** Además del contenido no determinista, la otra causa frecuente de fallos de SSR e hidratación es código que usa APIs que solo existen en el navegador (`localStorage`, `window`) mientras se renderiza en el servidor.

**Hazlo tú.** Crea `src/app/preferencias.service.ts`:

```ts
import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

@Injectable({ providedIn: 'root' })
export class PreferenciasService {
  private readonly platformId = inject(PLATFORM_ID);

  obtenerTemaGuardado(): string {
    if (!isPlatformBrowser(this.platformId)) {
      return 'claro'; // en el servidor no existe localStorage: valor por defecto
    }
    return localStorage.getItem('tema') ?? 'claro';
  }
}
```

Y `src/app/preferencias.service.spec.ts`, que simula el servidor sobrescribiendo `PLATFORM_ID`:

```ts
import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PreferenciasService } from './preferencias.service';

describe('PreferenciasService', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('en el servidor no toca localStorage y devuelve el valor por defecto', () => {
    TestBed.configureTestingModule({ providers: [{ provide: PLATFORM_ID, useValue: 'server' }] });
    const leer = vi.spyOn(Storage.prototype, 'getItem');
    localStorage.setItem('tema', 'oscuro');

    const tema = TestBed.inject(PreferenciasService).obtenerTemaGuardado();

    expect(tema).toBe('claro');
    expect(leer).not.toHaveBeenCalled();
  });

  it('en el navegador lee el tema guardado', () => {
    TestBed.configureTestingModule({ providers: [{ provide: PLATFORM_ID, useValue: 'browser' }] });
    localStorage.setItem('tema', 'oscuro');
    expect(TestBed.inject(PreferenciasService).obtenerTemaGuardado()).toBe('oscuro');
  });
});
```

```bash
npx ng test --watch=false
```

**Resultado esperado:** las dos pruebas pasan: con `PLATFORM_ID` igual a `'server'`, el servicio devuelve `'claro'` sin llamar a `localStorage.getItem`, aunque haya un tema guardado; con `'browser'`, devuelve `'oscuro'`.

**Fallo deliberado:** borra el bloque `if (!isPlatformBrowser(...)) { ... }`. **Error esperado:** `AssertionError: expected 'oscuro' to be 'claro'`. **Diagnóstico:** jsdom sí tiene `localStorage`, así que la prueba no explota; lo que detecta es que el servidor produciría un HTML distinto del que el navegador del usuario genera al hidratar (y en un servidor Node real, `localStorage` no existe y el render falla). Restaura el bloque.

**Entiende: la configuración de arranque.** `isPlatformBrowser` protege código puntual; la hidratación se activa al arrancar, en dos archivos que `ng new --ssr` de Angular 22 genera así:

```ts
// src/app/app.config.ts (cliente; el servidor lo reutiliza)
providers: [provideBrowserGlobalErrorListeners(), provideRouter(routes), provideClientHydration()]

// src/app/app.config.server.ts (solo servidor)
const serverConfig: ApplicationConfig = {
  providers: [provideServerRendering(withRoutes(serverRoutes))],
};
export const config = mergeApplicationConfig(appConfig, serverConfig);
```

`provideServerRendering()` (de `@angular/ssr`) renderiza en el servidor con las rutas de `app.routes.server.ts` (Tema 6); `provideClientHydration()` (de `@angular/platform-browser`) hace que el cliente reutilice ese HTML en vez de reconstruirlo. Si quitas `provideClientHydration()`, el cliente vuelve a renderizar todo desde cero sobre el HTML del servidor y pierdes la ventaja de la hidratación.

> **Trampa común:** Leer `localStorage` o `Date.now()` directamente en el render inicial de un componente hidratado causa discrepancias entre el HTML del servidor y el primer render del cliente (`NG0500`), rompiendo la hidratación silenciosamente o provocando saltos visuales; difiere esas lecturas al navegador con `afterNextRender` o protégelas con `isPlatformBrowser`.

#### Ejercicio verificable 2
Intermedio. ¿Qué token de `@angular/core` inyectas junto con `isPlatformBrowser(...)` en `PreferenciasService` para evitar tocar `localStorage` durante el renderizado en el servidor?

<details>
<summary>Ver solución comentada</summary>

`PLATFORM_ID` se inyecta con `inject(PLATFORM_ID)` y se evalúa con `isPlatformBrowser(this.platformId)`: en el servidor devuelve `false`, permitiendo retornar un valor determinista seguro sin acceder a APIs exclusivas del navegador.

</details>

**Respuesta esperada:** PLATFORM_ID

</details>

### Tema 3: `@defer` — estados reales, incluyendo error · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- diferir la descarga y renderizado de dependencias pesadas con bloques `@defer`, `@placeholder`, `@loading` y `@error`;
- elegir disparadores declarativos adecuados (`on interaction`, `on viewport`, `on idle`) sin escribir lógica manual de lazy-loading;
- probar de forma determinista el estado `DeferBlockState.Error` usando `fixture.getDeferBlocks()` en `TestBed`.

> **Problema real:** Un panel incluye una librería de gráficos de 400 KB debajo del pliegue. Aunque el usuario solo entre a consultar un dato rápido, el bundle inicial se vuelve pesado; peor aún, si falla la red al descargar el chunk bajo demanda y el equipo omitió `@error`, el usuario se queda mirando un botón congelado sin explicación.

> **Modelo mental:** `@defer` convierte la carga diferida de componentes standalone en una máquina de estados declarativa dentro de la plantilla: comienza mostrando el bloque `@placeholder`, transiciona a `@loading` cuando se cumple el disparador (como `on interaction`) y culmina en el contenido principal (`Complete`) o en la vista de recuperación (`@error`) si el chunk falla al descargarse.

#### Glosario del tema

**@defer (y @placeholder / @loading / @error)**
- **Definición técnica:** Sintaxis de plantilla de Angular que divide automáticamente en un *chunk* separado los componentes standalone usados dentro del bloque principal y gestiona su ciclo visual de carga bajo demanda.
- **En palabras sencillas:** Posponer la descarga de una sección pesada hasta que haga falta, definiendo qué mostrar mientras espera, mientras descarga y si falla.
- **Ejemplo:** `@defer (on interaction) { ... } @placeholder { ... } @loading (minimum 200ms) { ... } @error { ... }`.
- **Error típico:** Importar el componente diferido y además referenciarlo fuera del `@defer` (por ejemplo, en un `@ViewChild` tipado estáticamente o en otro lugar de la plantilla), lo que impide que Angular lo separe del bundle principal.

**DeferBlockState**
- **Definición técnica:** Enumeración de `@angular/core/testing` (`Placeholder`, `Loading`, `Complete`, `Error`) aceptada por `DeferBlockFixture.render(state)` para forzar cada estado de un bloque `@defer` en pruebas unitarias.
- **En palabras sencillas:** El selector de estado que te permite simular en un test qué ve el usuario cuando un bloque diferido está esperando, cargando o ha fallado.
- **Ejemplo:** `const [bloque] = await fixture.getDeferBlocks(); await bloque.render(DeferBlockState.Error);`.
- **Error típico:** Probar solo el camino feliz (`Complete`) y dejar sin cobertura el bloque `@error`, descubriendo en producción que no tiene `role="alert"` ni botón de reintento.

#### CÓMO FUNCIONA
```mermaid
stateDiagram-v2
  [*] --> Initial
  Initial --> Loading: trigger cumplido
  Loading --> Complete: descarga exitosa
  Loading --> Error: descarga falla
```

1. **Estado inicial (`Initial`):** Antes de que se cumpla el disparador (`on viewport`, `on interaction` o `on idle`), Angular renderiza únicamente el bloque `@placeholder` sin descargar el chunk JavaScript del componente diferido.
2. **Descarga en curso (`Loading`):** En cuanto se cumple el trigger, el bloque pasa a `Loading`, solicita el chunk bajo demanda y muestra `@loading` mientras llega el código.
3. **Resolución o recuperación (`Complete` / `Error`):** Si el chunk se descarga y compila correctamente, Angular monta el componente real (`Complete`); si la red falla, transiciona al bloque `@error` para ofrecer un mensaje claro o reintento en vez de fallar silenciosamente.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Centro de control logístico Tienda Aurora (aurora-angular)** · Carpeta viva `~/labs/angular/aurora-angular` · Estado previo: continúas sobre tu carpeta viva `~/labs/angular/aurora-angular` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```bash
mkdir -p src/app
```

```ts
// src/app/grafico-diferido.component.ts
import { Component } from '@angular/core';

@Component({
  selector: 'app-grafico-diferido',
  standalone: true,
  template: `
    @defer (on interaction) {
      <section data-testid="grafico">Gráfico de entregas cargado</section>
    } @placeholder {
      <button type="button">Ver gráfico</button>
    } @loading (minimum 200ms) {
      <p data-testid="cargando">Cargando…</p>
    } @error {
      <p data-testid="error-grafico" role="alert">No se pudo cargar el gráfico. Reintenta.</p>
    }
  `,
})
export class GraficoDiferidoComponent {}
```

```ts
// src/app/grafico-diferido.component.spec.ts
import { DeferBlockState, TestBed } from '@angular/core/testing';
import { GraficoDiferidoComponent } from './grafico-diferido.component';

describe('GraficoDiferidoComponent', () => {
  it('el estado Error muestra un mensaje explicito, no un placeholder congelado', async () => {
    await TestBed.configureTestingModule({ imports: [GraficoDiferidoComponent] }).compileComponents();
    const fixture = TestBed.createComponent(GraficoDiferidoComponent);
    fixture.detectChanges();

    const [bloqueDeferido] = await fixture.getDeferBlocks();

    // render(estado) exige el estado: aquí forzamos Error para probar ese camino sin una falla de red real
    await bloqueDeferido.render(DeferBlockState.Error);
    fixture.detectChanges();

    const mensajeError = fixture.nativeElement.querySelector('[data-testid="error-grafico"]');
    expect(mensajeError).not.toBeNull();
    expect(mensajeError.textContent).toContain('No se pudo cargar el gráfico');

    const grafico = fixture.nativeElement.querySelector('[data-testid="grafico"]');
    expect(grafico).toBeNull(); // el contenido real NUNCA se renderizo: la carga fallo
  });
});
```

```bash
npx ng test --watch=false
```

```ts
await bloqueDeferido.render(DeferBlockState.____);
```

> **Trampa común:** Escribir `@defer (on interaction)` sin un bloque `@placeholder` (o poniendo dentro del placeholder un contenedor sin elementos interactivos claros): `on interaction` requiere contenido sobre el cual el usuario pueda hacer clic o enfocar para disparar la carga.

#### Ejercicio verificable 3
Intermedio. En el fragmento `await bloqueDeferido.render(DeferBlockState.____);`, ¿qué valor de `DeferBlockState` debes pasar para verificar en el test el mensaje de fallo dentro de `@error`?

<details>
<summary>Ver solución comentada</summary>

`DeferBlockState.Error` fuerza la transición del bloque diferido al estado de error, renderizando la plantilla declarada dentro de `@error { ... }` y asegurando que el contenido principal nunca aparezca en el DOM.

</details>

**Respuesta esperada:** Error

</details>

### Tema 4: Zoneless · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- comprender cómo funciona la detección de cambios sin `Zone.js` impulsada por notificaciones directas de `signal()` y eventos de plantilla;
- configurar `provideZonelessChangeDetection()` en `TestBed` cuando se prueba o migra código existente;
- utilizar `await fixture.whenStable()` para validar actualizaciones de DOM sin depender de Zone.js ni llamadas forzadas a `detectChanges()`.

> **Problema real:** Una aplicación legacy arrastra `zone.js` (~35 KB) interceptando cada `setTimeout`, `Promise` y listener del navegador. Un ticker de terceros dispara eventos cada 16 ms provocando pasadas innecesarias de detección de cambios por todo el árbol de componentes, degradando el rendimiento y dificultando las pruebas de estabilidad.

> **Modelo mental:** Con Zone.js, Angular no sabe qué cambió cuando termina una operación asíncrona, así que revisa todo el árbol por si acaso. En modo **zoneless**, Angular elimina ese parche global: las vistas solo se programan cuando cambia un `signal` leído por esa plantilla, llega un evento del DOM, emite un `async` pipe o alguien marca explícitamente con `ChangeDetectorRef.markForCheck()`. En proyectos nuevos desde Angular 21, zoneless viene activado por defecto.

#### Glosario del tema

**Zoneless Change Detection**
- **Definición técnica:** Modo de detección de cambios de Angular que prescinde de `Zone.js` y planifica renderizados exclusivamente a partir de notificaciones reactivas (signals, eventos de plantilla, `async` pipe, `markForCheck`).
- **En palabras sencillas:** Angular deja de vigilar cada temporizador global y actualiza únicamente cuando un signal o evento avisa que algo cambió.
- **Ejemplo:** `TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });`.
- **Error típico:** Mutar propiedades planas de clase dentro de un `setTimeout` o suscripción externa esperando que la vista se entere sin usar `signal()` ni `markForCheck()`.

**provideZonelessChangeDetection()**
- **Definición técnica:** Proveedor de configuración que habilita el planificador de detección sin Zone.js en aplicaciones heredadas o entornos aislados de `TestBed` (predeterminado automáticamente en proyectos nuevos desde Angular 21+).
- **En palabras sencillas:** El interruptor para activar el modo sin `Zone.js` en aplicaciones que aún no nacieron zoneless.
- **Ejemplo:** `providers: [provideZonelessChangeDetection()]` dentro de `TestBed.configureTestingModule`.
- **Error típico:** Llamar `fixture.detectChanges()` manualmente en cada paso ocultando que una propiedad olvidó ser `signal`, impidiendo detectar que la vista no se actualizaría sola en zoneless real.

#### LA ANALOGÍA
**Conceptos clave:** `provideZonelessChangeDetection`, precisión de signals, `fixture.whenStable()`.

Cuando el estado de una aplicación está modelado con signals, cada uno notifica exactamente qué vistas dependen de él al cambiar, mediante el sistema de suscripción fina que sustenta `computed()` y los templates reactivos. `provideZonelessChangeDetection()` habilita este modo sin Zone.js; en tests, `await fixture.whenStable()` espera a que la aplicación zoneless termine de procesar cambios pendientes, el equivalente zoneless a `detectChanges()` para escenarios donde el cambio se originó fuera del control directo del test. Zoneless pasó a ser estable a partir de Angular 20.2 y es el valor por defecto para proyectos nuevos generados con `ng new` desde Angular 21: no hace falta llamar `provideZonelessChangeDetection()` a mano en un proyecto nuevo, solo al migrar uno existente que todavía dependa de Zone.js (o, como en este tema, al configurarlo explícitamente dentro de un `TestBed` para un test aislado).

**Analogía:** Zone.js es un guardia que revisa cada habitación de un edificio tras escuchar cualquier ruido en cualquier parte, sin saber de dónde vino; el modelo zoneless con signals es un sistema de sensores específicos que notifican con precisión exacta cuál habitación cambió, sin revisar el resto del edificio.

**Diagrama:**

```
┌── Con Zone.js ─────────────────────┐  cualquier evento async → revisar TODO el árbol (impreciso)
└──────────────────────────────┘
┌── Zoneless (con signals) ──────────┐  un signal cambia → SOLO se actualizan sus vistas dependientes
└──────────────────────────────┘
```

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Objetivo observable
Al finalizar podrás confirmar, con `provideZonelessChangeDetection()` real configurado en `TestBed`, que actualizar un `signal` refleja el cambio en el DOM automáticamente tras `await fixture.whenStable()`, sin depender de Zone.js interceptando operaciones asíncronas.

**Conocimiento previo:** Módulo 2 de este track (signals); Módulo 10 Tema 1 (`fixture.whenStable()`).

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Centro de control logístico Tienda Aurora (aurora-angular)** · Carpeta viva `~/labs/angular/aurora-angular` · Estado previo: continúas sobre tu carpeta viva `~/labs/angular/aurora-angular` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

1. Configura un `TestBed` con `providers: [provideZonelessChangeDetection()]` y un componente standalone que muestre `{{ contador() }}` a partir de un `contador = signal(0)`.
2. Crea el `fixture`, espera el primer pintado con `await fixture.whenStable()`, modifica el valor con `fixture.componentInstance.contador.set(5)` y vuelve a esperar con `await fixture.whenStable()` sin llamar a `detectChanges()`.
3. Verifica que `fixture.nativeElement.textContent` refleja `'5'`, comprobando que el signal notificó al planificador zoneless por sí solo.

> **Trampa común:** Mantener propiedades planas (`contador = 0`) y esconder el problema en las pruebas llamando a `fixture.detectChanges()` manualmente: el test pasará en `TestBed`, pero en producción zoneless la pantalla jamás se actualizará tras un `setTimeout` o respuesta de red fuera de un signal.

#### Ejercicio verificable 4
Intermedio. En una prueba configurada con `provideZonelessChangeDetection()`, ¿qué método del `fixture` debes esperar (`await`) tras actualizar un `signal` para comprobar el DOM actualizado sin forzar `detectChanges()`?

<details>
<summary>Ver solución comentada</summary>

`await fixture.whenStable()` espera a que el planificador zoneless complete la pasada de renderizado disparada por el `signal`, manteniendo las pruebas fieles al ciclo real de producción sin Zone.js.

</details>

**Respuesta esperada:** fixture.whenStable()

</details>

### Tema 5: OnPush por defecto (Angular 22): qué se revisa y cuándo usar `Eager` · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- entender por qué Angular 22 aplica la estrategia `OnPush` por defecto y qué eventos marcan una vista como sucia;
- distinguir por qué mutar un objeto en sitio (`this.envio().estado = ...`) no dispara la actualización frente a reemplazar la referencia con `.update(...)`;
- elegir con orden de prioridad entre migrar a `signal`, invocar `ChangeDetectorRef.markForCheck()` o recurrir puntualmente a `ChangeDetectionStrategy.Eager`.

> **Problema real:** Un equipo actualiza o copia un componente antiguo a Angular 22 donde un callback de `setTimeout` o una librería externa modifica `this.estado = 'entregado'` en un campo plano, o bien muta una propiedad interna del objeto recibido por `input()`. Como ahora todos los componentes nacen con `OnPush` por defecto, la interfaz queda congelada mostrando `'en ruta'` indefinidamente.

> **Modelo mental:** Con `OnPush` por defecto, Angular asume que cada componente es una vista disciplinada: solo se vuelve a revisar cuando cambia un `input()` por referencia, ocurre un evento en su propia plantilla, emite un `async` pipe, cambia un `signal` leído en su template o se llama explícitamente a `markForCheck()`. Mutar una propiedad dentro del mismo objeto mantiene idéntica la referencia, por lo que Angular ni se entera; `ChangeDetectionStrategy.Eager` es la válvula de escape temporal para componentes heredados que necesitan revisarse en cada pasada del padre.

#### Glosario del tema

**OnPush por defecto (Angular 22)**
- **Definición técnica:** Comportamiento predeterminado de los componentes en Angular 22 por el cual un componente no se revisa en cada ciclo global sino únicamente cuando sus dependencias reactivas (`signal`, `input()`, `async`), eventos locales o `markForCheck()` lo marcan.
- **En palabras sencillas:** Angular ya no revisa tu componente por defecto en cada clic de otra parte de la app; solo lo repinta cuando recibe un aviso explícito o cambia un dato nuevo.
- **Ejemplo:** `this.envio.update((e) => ({ ...e, estado: 'entregado' }));` crea un nuevo objeto que sí dispara la actualización.
- **Error típico:** Mutar el objeto contenido en un signal o input (`this.envio().estado = 'entregado'`) esperando que `FichaEnvio` detecte el cambio.

**ChangeDetectorRef.markForCheck()**
- **Definición técnica:** Método inyectable en un componente que marca la vista actual y sus ancestros como pendientes de revisión (y programa una pasada de detección en modo zoneless).
- **En palabras sencillas:** El timbre manual que toca un componente heredado con campos planos para avisar a Angular: «acabo de cambiar por fuera del template, repíntame».
- **Ejemplo:** `this.estado = nuevo; this.cdr.markForCheck();`.
- **Error típico:** Olvidar `markForCheck()` tras actualizar una propiedad plana desde una suscripción RxJS manual o un callback de librería externa.

**ChangeDetectionStrategy.Eager**
- **Definición técnica:** Estrategia explícita de `@Component({ changeDetection: ChangeDetectionStrategy.Eager })` que revierte un componente concreto al comportamiento tradicional (antes `Default`), revisándolo en cada pasada de detección mientras su subárbol se evalúa.
- **En palabras sencillas:** Una excepción temporal por componente para código heredado que depende de revisiones constantes desde un padre.
- **Ejemplo:** `@Component({ selector: 'app-legacy', changeDetection: ChangeDetectionStrategy.Eager, ... })`.
- **Error típico:** Configurar `Eager` de forma global o sin resolver la causa raíz, desperdiciando el ahorro de rendimiento de `OnPush` y sin funcionar siquiera en zoneless si nada programa una pasada.

#### CÓMO FUNCIONA

En `legado.ts`, `EstadoLegado` conserva un campo plano `estado`, pero su método `actualizar()` llama a `this.cdr.markForCheck()` justo después de reasignar el campo, logrando que `OnPush` (y zoneless) lo repinten. En contraste, `ListaFichas` demuestra que `mutar()` no cambia la referencia de `envio()`, mientras `reemplazar()` usa `update(...)` devolviendo una copia inmutable `{ ...e, estado: 'entregado' }` que sí propaga el cambio a `FichaEnvio`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Centro de control logístico Tienda Aurora (aurora-angular)** · Carpeta viva `~/labs/angular/aurora-angular` · Estado previo: continúas sobre tu carpeta viva `~/labs/angular/aurora-angular` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

**1. Contexto**
Al copiar un componente de un proyecto anterior a Angular 22, encontrarás campos planos que cambian en callbacks (un `setTimeout`, una suscripción de RxJS, una librería de mapas). La mejor corrección es convertirlos en signals; mientras tanto, hay dos salidas.

**2. Hazlo tú**
Crea `src/app/onpush/legado.ts`:

```ts
import { ChangeDetectorRef, Component, inject, input, signal } from '@angular/core';

export interface Envio {
  guia: string;
  estado: string;
}

// Código heredado: un campo plano que cambia fuera de un evento del template.
@Component({
  selector: 'app-estado-legado',
  template: `<p>Legado: {{ estado }}</p>`,
})
export class EstadoLegado {
  private readonly cdr = inject(ChangeDetectorRef);
  estado = 'en ruta';

  actualizar(nuevo: string) {
    this.estado = nuevo;
    this.cdr.markForCheck(); // avisa a Angular de que esta vista cambió
  }
}

@Component({
  selector: 'app-ficha-envio',
  template: `<p>{{ envio().guia }}: {{ envio().estado }}</p>`,
})
export class FichaEnvio {
  readonly envio = input.required<Envio>();
}

@Component({
  selector: 'app-lista-fichas',
  imports: [FichaEnvio],
  template: `
    <app-ficha-envio [envio]="envio()" />
    <button (click)="mutar()">Mutar</button>
    <button (click)="reemplazar()">Reemplazar</button>
  `,
})
export class ListaFichas {
  readonly envio = signal<Envio>({ guia: 'RF-4471', estado: 'en ruta' });

  mutar() {
    this.envio().estado = 'entregado'; // ❌ mismo objeto: el input no cambia
  }

  reemplazar() {
    this.envio.update((e) => ({ ...e, estado: 'entregado' })); // ✅ objeto nuevo
  }
}
```

Agrega al `describe` de `estado-conductor.spec.ts` (importa `EstadoLegado` y `ListaFichas` desde `./legado`):

```ts
  it('markForCheck repinta un componente heredado', async () => {
    const fixture = TestBed.createComponent(EstadoLegado);
    await fixture.whenStable();
    fixture.componentInstance.actualizar('entregado');
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('Legado: entregado');
  });
```

**Resultado esperado:** la prueba pasa: `markForCheck()` marca la vista y, en una app zoneless, además programa la pasada de detección.

**Fallo deliberado:** comenta la línea `this.cdr.markForCheck();`. **Error esperado:** `expected 'Legado: en ruta' to contain 'Legado: entregado'`. **Diagnóstico:** sin marca, `OnPush` salta el componente; y en zoneless ni siquiera hay pasada, así que tampoco `Eager` bastaría aquí: nada le avisó a Angular. Restaura la línea.

**3. Entiende**
Orden de preferencia: (1) convierte el estado en `signal` (corrige la causa); (2) si no puedes todavía, llama a `markForCheck()` justo después de cambiar el campo; (3) `changeDetection: ChangeDetectionStrategy.Eager` como solución temporal para un componente que depende de que lo revisen en cada pasada (por ejemplo, porque lo actualiza un padre que sí tiene pasadas). **Límite:** `Eager` hace que el componente y su subárbol se revisen siempre; úsalo por componente, con un comentario que explique por qué, y no como valor general.

**4. Cierra**
Busca en tu proyecto campos planos que cambian fuera del template y clasifícalos: signal, `markForCheck()` o `Eager`.

> **Trampa común:** Mutar una propiedad interna del objeto contenido en un `signal` (`this.envio().estado = 'entregado'`) en lugar de pasar una nueva referencia con `.update((e) => ({ ...e, ... }))`: la igualdad referencial (`Object.is`) del signal y del `input()` hijo sigue siendo verdadera y la vista no se actualiza.

#### Ejercicio verificable 5
Intermedio. En `ListaFichas`, ¿por qué hacer clic en el botón `Mutar` (`this.envio().estado = 'entregado'`) no actualiza `<app-ficha-envio>`, mientras que `Reemplazar` (`this.envio.update((e) => ({ ...e, estado: 'entregado' }))`) sí lo hace?

<details>
<summary>Ver solución comentada</summary>

Los signals y los `input()` bajo `OnPush` detectan cambios comparando la referencia del objeto mediante igualdad (`Object.is`). `mutar()` altera una propiedad dentro del mismo objeto en memoria sin notificar al signal ni cambiar la referencia recibida por `FichaEnvio`; en cambio, `reemplazar()` llama a `.update()` devolviendo un objeto nuevo (`{ ...e, estado: 'entregado' }`), lo que dispara la propagación hacia el hijo.

</details>

**Respuesta esperada:** Porque mutar mantiene la misma referencia de objeto y update() entrega un objeto nuevo

</details>

### Tema 6: Modos de render por ruta: SSR, prerender (SSG) y CSR con app.routes.server.ts · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- asignar un `RenderMode` distinto a cada ruta en `app.routes.server.ts` según su frecuencia de cambio, SEO y personalización;
- generar múltiples páginas estáticas para rutas parametrizadas durante `ng build` usando `RenderMode.Prerender` y `getPrerenderParams`;
- conectar las rutas de servidor en `app.config.server.ts` mediante `provideServerRendering(withRoutes(serverRoutes))`.

> **Problema real:** Una aplicación híbrida renderiza en servidor en cada petición hasta su página estática de "Ayuda" (desperdiciando CPU) y, al mismo tiempo, intenta prerenderizar en build la ruta privada `/panel/**` que depende de cookies de sesión del navegador, provocando redirecciones rotas o fugas de estado entre usuarios.

> **Modelo mental:** No toda la aplicación necesita la misma estrategia de renderizado. `app.routes.server.ts` actúa como un enrutador de despacho en el servidor que asigna a cada URL su modo óptimo: `Prerender` (SSG) hornea el HTML una sola vez en `ng build` para páginas públicas estables, `Server` (SSR) genera HTML fresco en cada petición para datos dinámicos con SEO, y `Client` (CSR) entrega el cascarón al navegador para paneles privados autenticados.

#### Glosario del tema

**RenderMode (`Prerender`, `Server`, `Client`)**
- **Definición técnica:** Enumeración de `@angular/ssr` que define en `ServerRoute` si una ruta se genera estáticamente en build (`Prerender`), dinámicamente por petición en Node (`Server`) o solo en el navegador (`Client`).
- **En palabras sencillas:** La etiqueta que decide por cada URL si se cocina antes de publicar, al momento de pedirla o directamente en el navegador del usuario.
- **Ejemplo:** `{ path: 'panel/**', renderMode: RenderMode.Client }`.
- **Error típico:** Marcar rutas privadas autenticadas con `RenderMode.Prerender`, intentando construir HTML estático sin sesión de usuario.

**getPrerenderParams()**
- **Definición técnica:** Función asíncrona opcional en una `ServerRoute` parametrizada con `RenderMode.Prerender` que devuelve el arreglo de combinaciones de parámetros (`Record<string, string>[]`) a generar en `ng build`.
- **En palabras sencillas:** La lista de valores concretos (como slugs de ciudades) que Angular necesita conocer al compilar para fabricar un `index.html` por cada uno.
- **Ejemplo:** `async getPrerenderParams() { return [{ slug: 'bogota' }, { slug: 'medellin' }, { slug: 'cali' }]; }`.
- **Error típico:** Usar `RenderMode.Prerender` sobre una ruta con parámetros (`ciudades/:slug`) olvidando definir `getPrerenderParams()`, lo que impide a Angular saber qué páginas estáticas generar.

#### CÓMO FUNCIONA
```mermaid
flowchart TB
    R{"¿El HTML es igual para todos<br/>y cambia poco?"} -->|sí| P["RenderMode.Prerender<br/>ng build"]
    R -->|no| S{"¿Necesita SEO o<br/>primera pintura rápida?"}
    S -->|sí| SSR["RenderMode.Server<br/>cada petición"]
    S -->|no| C["RenderMode.Client<br/>navegador"]
```

1. **Contenido estático compartido (`RenderMode.Prerender`):** Si el HTML es idéntico para todos los visitantes y cambia poco (como portada, `/ayuda` o rutas enumerables con `getPrerenderParams()`), `app.routes.server.ts` lo genera una sola vez durante `ng build` como archivo estático.
2. **Contenido dinámico con SEO o pintura rápida (`RenderMode.Server`):** Si el HTML varía por petición pero necesita indexación o primera pintura inmediata, Angular lo renderiza en el servidor en cada solicitud.
3. **Rutas privadas interactivas (`RenderMode.Client`):** Cuando la pantalla depende de sesión local y no requiere SEO (por ejemplo un panel autenticado), el servidor delega el renderizado completo al navegador para ahorrar CPU en backend.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Centro de control logístico Tienda Aurora (aurora-angular)** · Carpeta viva `~/labs/angular/aurora-angular` · Estado previo: continúas sobre tu carpeta viva `~/labs/angular/aurora-angular` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```ts
import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  { path: '', renderMode: RenderMode.Prerender },
  { path: 'ayuda', renderMode: RenderMode.Prerender },
  {
    path: 'ciudades/:slug',
    renderMode: RenderMode.Prerender,
    // Una página HTML por ciudad, generada en ng build.
    async getPrerenderParams() {
      return [{ slug: 'bogota' }, { slug: 'medellin' }, { slug: 'cali' }];
    },
  },
  { path: 'seguimiento/:codigo', renderMode: RenderMode.Server },
  { path: 'panel/**', renderMode: RenderMode.Client },
  { path: '**', renderMode: RenderMode.Server },
];
```

```ts
import { mergeApplicationConfig, ApplicationConfig } from '@angular/core';
import { provideServerRendering, withRoutes } from '@angular/ssr';
import { appConfig } from './app.config';
import { serverRoutes } from './app.routes.server';

const serverConfig: ApplicationConfig = {
  providers: [provideServerRendering(withRoutes(serverRoutes))],
};

export const config = mergeApplicationConfig(appConfig, serverConfig);
```

```bash
ng build
ls dist/academia-ssr/browser/ciudades
# bogota  cali  medellin   <- cada carpeta tiene su index.html prerenderizado
npm run serve:ssr:academia-ssr
```

```text
ng build termina con una línea «Prerendered N static routes» y crea dist/academia-ssr/browser/ciudades/bogota/index.html, medellin/index.html y cali/index.html.
Al pedir /seguimiento/ENV-42 con el servidor SSR, el HTML de la respuesta ya trae el contenido de la página.
```

> **Trampa común:** Colocar la ruta comodín `{ path: '**', renderMode: RenderMode.Server }` al principio del arreglo `serverRoutes` en lugar de al final: el primer patrón coincidente gana y anularía los modos específicos de prerenderizado y cliente definidos debajo.

#### Ejercicio verificable 6
Básico. En `app.routes.server.ts`, ¿qué valor de `RenderMode` debes asignar a `{ path: 'panel/**', ... }` para que el panel privado autenticado se renderice exclusivamente en el navegador del usuario?

<details>
<summary>Ver solución comentada</summary>

`RenderMode.Client` indica al servidor SSR que entregue la app sin renderizar esa ruta en Node.js, delegando el renderizado completo al cliente una vez autenticado.

</details>

**Respuesta esperada:** RenderMode.Client

</details>

### Tema 7: Hidratación incremental: @defer con hydrate on para despertar solo lo que se usa · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- aprovechar la hidratación incremental activada por defecto en Angular 22 con `provideClientHydration()`;
- diferir la descarga e hidratación del JavaScript de secciones no críticas usando `@defer (hydrate on viewport | interaction | idle | when | never)`;
- comprender la repetición automática de eventos (*event replay*) cuando un usuario interactúa antes de que un bloque termine de hidratarse.

> **Problema real:** Una página de seguimiento renderizada con SSR pinta al instante, pero debajo del pliegue incluye un mapa interactivo pesado. Aunque el usuario nunca baje hasta el mapa, el navegador descarga e hidrata todo su JavaScript al inicio, bloqueando el hilo principal y empeorando el tiempo de respuesta inicial (INP).

> **Modelo mental:** La hidratación incremental separa **verse** de **despertarse**: el servidor envía el HTML completo (incluido el mapa, que ya es visible desde el primer milisegundo), pero los bloques marcados con `@defer (hydrate on ...)` permanecen dormidos sin descargar ni ejecutar su JavaScript hasta que se cumple su disparador (`viewport`, `interaction`, `idle`, `when`). Si el usuario hace clic antes de despertar el bloque, Angular graba el evento y lo reproduce en cuanto termina de hidratarse.

#### Glosario del tema

**Hidratación incremental (`@defer (hydrate on ...)`)**
- **Definición técnica:** Mecanismo habilitado por defecto en Angular 22 dentro de `provideClientHydration()` que permite renderizar el contenido de un `@defer` en SSR y posponer la descarga e hidratación de su código cliente hasta que se cumpla un disparador `hydrate`.
- **En palabras sencillas:** Mostrar la sección ya pintada desde el servidor pero descargar e inicializar su JavaScript solo cuando el usuario de verdad se acerque o interactúe con ella.
- **Ejemplo:** `@defer (hydrate on viewport) { <app-mapa-envio /> }`.
- **Error típico:** Usar `hydrate never` en componentes con botones o formularios pensando que ahorra recursos: `hydrate never` nunca hidrata el bloque y lo deja estático para siempre.

**Repetición de eventos (Event Replay)**
- **Definición técnica:** Capacidad integrada junto a la hidratación incremental que captura interacciones del usuario sobre DOM aún no hidratado y las vuelve a despachar sobre el componente una vez completada su hidratación.
- **En palabras sencillas:** Si el usuario toca un botón antes de que termine de cargar su JavaScript, Angular recuerda ese clic y lo ejecuta apenas el botón despierta.
- **Ejemplo:** Tocar un bloque con `@defer (hydrate on interaction)` y recibir el efecto del clic automáticamente al finalizar la descarga del chunk.
- **Error típico:** Intentar implementar la hidratación incremental en una aplicación solo cliente (`--ssr=false`), donde no existe HTML previo del servidor que hidratar.

#### LA ANALOGÍA
**Conceptos clave:** hidratación, hidratación incremental (por defecto en Angular 22), `withNoIncrementalHydration`, `@defer (hydrate on ...)`, `hydrate when`, `hydrate never`, repetición de eventos.

Con SSR, el navegador recibe el HTML ya pintado. **Hidratar** es conectar ese HTML con el JavaScript de Angular para que responda a clics.

Con la hidratación incremental activa (el valor por defecto de `provideClientHydration()` en Angular 22), un bloque `@defer` con disparador `hydrate` se **renderiza en el servidor** (el usuario lo ve) pero su JavaScript se descarga e hidrata solo cuando se cumple el disparador:

| Disparador | Hidrata cuando… |
|---|---|
| `hydrate on viewport` | el bloque entra en pantalla |
| `hydrate on interaction` | el usuario toca o hace clic en el bloque |
| `hydrate on idle` | el navegador está libre |
| `hydrate when condicion` | una expresión se vuelve verdadera |
| `hydrate never` | nunca: queda como HTML estático |

Si el usuario hace clic antes de que el bloque esté hidratado, Angular **guarda el evento y lo repite** al terminar (la repetición de eventos se activa sola con la hidratación incremental).

**Analogía:** la página llega como una casa amoblada con las luces apagadas; la hidratación incremental enciende cada cuarto cuando alguien entra. La analogía falla en que el cuarto ya es visible antes de encender la luz: el HTML del servidor siempre se ve.

**Límite de uso:** no sirve sin SSR: en una app solo de cliente no hay HTML que hidratar. `hydrate never` deja el bloque sin interacción para siempre; úsalo solo en contenido realmente estático.

```mermaid
sequenceDiagram
    participant S as Servidor
    participant N as Navegador
    S->>N: HTML completo: estado + mapa
    N->>N: hidrata el estado (crítico)
    Note over N: el mapa se ve, pero sin JS
    N->>N: el usuario baja hasta el mapa
    N->>S: descarga el chunk del mapa
    N->>N: hidrata el mapa
```

#### CÓMO FUNCIONA
En `app.config.ts`, `provideClientHydration()` activa automáticamente la hidratación incremental (y solo se desactiva pasando `withNoIncrementalHydration()`). Al envolver un componente secundario en `@defer (hydrate on viewport)`, el servidor lo incluye en el HTML inicial, pero el navegador omite su chunk hasta que el usuario hace scroll hacia esa zona, momento en que descarga el script, hidrata el subárbol y reproduce cualquier evento capturado entretanto.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Objetivo observable
Usa Angular 22 con SSR activo (`npx -y @angular/cli@22 new academia-ssr --ssr --defaults --skip-git`). Desde Angular 22, la hidratación incremental viene activada por defecto: `withIncrementalHydration()` está marcado `@deprecated` («Since v22.0.0, incremental hydration is enabled by default with `provideClientHydration`») y se desactiva con `withNoIncrementalHydration()`. Trabajarás en `src/app/app.config.ts` y en la plantilla de la página de seguimiento.

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Centro de control logístico Tienda Aurora (aurora-angular)** · Carpeta viva `~/labs/angular/aurora-angular` · Estado previo: continúas sobre tu carpeta viva `~/labs/angular/aurora-angular` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

1. Verifica en `src/app/app.config.ts` que `provideClientHydration()` esté registrado en `providers` (sin necesidad de añadir el deprecado `withIncrementalHydration()`).
2. En la plantilla de la página de seguimiento, envuelve la sección secundaria pesada (por ejemplo el mapa de ruta) con `@defer (hydrate on viewport) { <app-mapa-ruta /> } @placeholder { <p>Mapa de entrega</p> }`.
3. Compila y ejecuta con SSR (`npm run build && npm run serve:ssr:academia-ssr`), inspecciona la respuesta HTML inicial para comprobar que el mapa viene renderizado desde el servidor y observa en la pestaña *Network* cómo su chunk JS se descarga recién cuando haces scroll hasta él.

> **Trampa común:** Añadir `hydrate never` a un bloque que contiene botones interactivos o enlazar el componente diferido desde fuera del `@defer`: `hydrate never` deja el bloque sin hidratación ni interactividad permanente, y referenciar el componente fuera del bloque impide separarlo en un chunk diferido.

#### Ejercicio verificable 7
Intermedio. En Angular 22, si por algún motivo de compatibilidad necesitaras desactivar la hidratación incremental que viene activa por defecto en `provideClientHydration()`, ¿qué función de configuración debes pasarle como argumento?

<details>
<summary>Ver solución comentada</summary>

En Angular 22 la hidratación incremental es el comportamiento predeterminado de `provideClientHydration()`, por lo que `withIncrementalHydration()` quedó marcado como `@deprecated` y para desactivarla explícitamente se pasa `withNoIncrementalHydration()` (`provideClientHydration(withNoIncrementalHydration())`).

</details>

**Respuesta esperada:** withNoIncrementalHydration()

</details>

> **Hacia dónde vamos:** En el [Módulo 12: Migraciones](/curso/angular/12) continuarás dentro de tu misma carpeta viva `~/labs/angular/aurora-angular` (sin empezar en carpetas desconectadas) para avanzar hacia **Versiones, compatibilidad y migraciones de Angular**.
